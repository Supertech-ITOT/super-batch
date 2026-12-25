package com.supertech.acquisition.opcua.scheduler;

import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.stream.Collectors;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.mapper.OpcUaServerConfigMapper;
import com.supertech.acquisition.opcua.repository.OpcUaServerConfigRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class OpcUaConnectionScheduler {

    private final OpcUaServerConfigRepository serverConfigRepository;
    private final OpcUaServerConfigMapper serverConfigMapper;
    private final OpcUaClientManager clientManager;

    private final AtomicBoolean syncing = new AtomicBoolean(false);
    private final Set<Long> offlineServerIds = ConcurrentHashMap.newKeySet();

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        log.info("[OPC UA] Startup sync started");
        syncConnections();
    }

    @Scheduled(
            initialDelayString = "${opcua.connection.sync-interval-ms:10000}",
            fixedDelayString = "${opcua.connection.sync-interval-ms:10000}")
    public void syncConnections() {
        if (!syncing.compareAndSet(false, true)) {
            return;
        }

        try {
            List<OpcUaServerConfig> activeConfigs = serverConfigRepository.findAllByDeletedFalse();
            Set<Long> activeIds = activeConfigs.stream()
                    .map(OpcUaServerConfig::getId)
                    .collect(Collectors.toSet());

            // 1. Disconnect clients whose configs were deleted
            for (Long connectedId : clientManager.getConnectedServerIds()) {
                if (!activeIds.contains(connectedId)) {
                    log.info("[OPC UA] Removed | ID: {} | Config deleted", connectedId);
                    clientManager.disconnect(connectedId);
                    offlineServerIds.remove(connectedId);
                }
            }
            offlineServerIds.retainAll(activeIds);

            // 2. Health check connected clients and connect/reconnect missing ones
            for (OpcUaServerConfig config : activeConfigs) {
                Long serverConfigId = config.getId();

                if (clientManager.isConnected(serverConfigId)) {
                    if (clientManager.isHealthy(serverConfigId)) {
                        continue;
                    }
                    log.warn("[OPC UA] Offline | ID: {} | Endpoint: {} | Disconnecting",
                            serverConfigId, config.getEndpointUrl());
                    clientManager.disconnect(serverConfigId);
                }

                try {
                    clientManager.connect(serverConfigMapper.toResponse(config));
                    if (offlineServerIds.remove(serverConfigId)) {
                        log.info("[OPC UA] Reconnected | ID: {} | Endpoint: {}",
                                serverConfigId, config.getEndpointUrl());
                    }
                } catch (Exception exception) {
                    if (offlineServerIds.add(serverConfigId)) {
                        log.warn("[OPC UA] Unreachable | ID: {} | Endpoint: {} | Retrying silently",
                                serverConfigId, config.getEndpointUrl());
                    }
                }
            }
        } finally {
            syncing.set(false);
        }
    }
}

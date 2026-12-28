package com.supertech.acquisition.opcua.cache;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.entity.Tag;
import com.supertech.acquisition.opcua.repository.OpcUaServerConfigRepository;
import com.supertech.acquisition.opcua.repository.TagRepository;
import com.supertech.acquisition.opcua.util.OpcUaErrorUtils;
import com.supertech.acquisition.opcua.util.OpcUaLoggingEvaluator;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class OpcUaHistorianCache {

    private final OpcUaServerConfigRepository serverConfigRepository;
    private final TagRepository tagRepository;
    private final OpcUaLoggingEvaluator loggingEvaluator;

    private volatile Map<Long, OpcUaServerConfig> serversById = Map.of();
    private volatile Map<Long, List<Tag>> historizedTagsByServer = Map.of();

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        log.info("[OPC UA] Loading historian cache on startup");
        refresh();
    }

    public synchronized void refresh() {
        try {
            List<OpcUaServerConfig> servers = serverConfigRepository.findAllByDeletedFalse();
            serversById = servers.stream()
                    .collect(Collectors.toMap(OpcUaServerConfig::getId, s -> s));

            List<Tag> tags = tagRepository.findByIsHistorizedTrueAndDeletedFalse();
            historizedTagsByServer = tags.stream()
                    .filter(tag -> tag.getNodeId() != null && !tag.getNodeId().isBlank())
                    .collect(Collectors.groupingBy(Tag::getOpcUaServerConfigId));

            Set<Long> activeTagIds = tags.stream().map(Tag::getId).collect(Collectors.toSet());
            loggingEvaluator.retainOnly(activeTagIds);
            log.info("[OPC UA] Cache refreshed | Servers: {} | Historized Tags: {}",
                    serversById.size(), activeTagIds.size());
        } catch (Exception ex) {
            log.warn("[OPC UA] Cache refresh failed | Reason: {}", OpcUaErrorUtils.getErrorMessage(ex));
        }
    }

    public OpcUaServerConfig getServer(Long serverId) {
        return serversById.get(serverId);
    }

    public Set<Long> getActiveServerIds() {
        return serversById.keySet();
    }

    public Map<Long, List<Tag>> getHistorizedTagsByServer() {
        return historizedTagsByServer;
    }
}

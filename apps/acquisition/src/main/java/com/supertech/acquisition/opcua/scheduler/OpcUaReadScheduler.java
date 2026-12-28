package com.supertech.acquisition.opcua.scheduler;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.supertech.acquisition.opcua.cache.OpcUaHistorianCache;
import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.service.OpcUaHistorianReader;
import com.supertech.acquisition.taglog.dto.TagLogRequest;
import com.supertech.acquisition.taglog.service.TagLogService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class OpcUaReadScheduler {

    private static final int DEFAULT_SCAN_RATE_MS = 1000;

    private final OpcUaHistorianCache cache;
    private final OpcUaClientManager clientManager;
    private final OpcUaHistorianReader historianReader;
    private final TagLogService tagLogService;

    private final AtomicBoolean reading = new AtomicBoolean(false);
    private final ConcurrentHashMap<Long, Long> lastScanMillis = new ConcurrentHashMap<>();

    @Scheduled(
            initialDelayString = "${opcua.read.poll-interval-ms:500}",
            fixedDelayString = "${opcua.read.poll-interval-ms:500}")
    public void readHistorizedTags() {
        if (!reading.compareAndSet(false, true)) {
            return;
        }

        try {
            long nowMillis = System.currentTimeMillis();
            lastScanMillis.keySet().retainAll(cache.getActiveServerIds());

            LocalDateTime now = LocalDateTime.now();
            List<TagLogRequest> logsToSave = new ArrayList<>();

            cache.getHistorizedTagsByServer().forEach((serverId, tags) -> {
                OpcUaServerConfig server = cache.getServer(serverId);
                if (!isDueForScan(server, nowMillis)) {
                    return;
                }
                lastScanMillis.put(serverId, nowMillis);
                logsToSave.addAll(historianReader.collectLogs(server, tags, now));
            });

            if (!logsToSave.isEmpty()) {
                tagLogService.saveAll(logsToSave);
            }
        } finally {
            reading.set(false);
        }
    }

    private boolean isDueForScan(OpcUaServerConfig server, long nowMillis) {
        if (server == null || !clientManager.isConnected(server.getId())) {
            return false;
        }
        int scanRate = server.getScanRate() != null && server.getScanRate() > 0
                ? server.getScanRate()
                : DEFAULT_SCAN_RATE_MS;
        return nowMillis - lastScanMillis.getOrDefault(server.getId(), 0L) >= scanRate;
    }
}

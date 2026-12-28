package com.supertech.superbatch.plant.opcua.notifier;

import java.util.concurrent.CompletableFuture;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.client.RestClient;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class AcquisitionCacheNotifier {

    private final RestClient restClient;
    private final String internalSecret;

    public AcquisitionCacheNotifier(
            @Value("${acquisition.url:http://localhost:8082}") String acquisitionUrl,
            @Value("${gateway.internal.secret}") String internalSecret) {
        this.restClient = RestClient.builder()
                .baseUrl(acquisitionUrl)
                .build();
        this.internalSecret = internalSecret;
    }

    /**
     * Triggers an asynchronous cache refresh on the acquisition service
     * after the current database transaction commits.
     */
    public void notifyRefresh() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    sendRefreshAsync();
                }
            });
            return;
        }
        sendRefreshAsync();
    }

    private void sendRefreshAsync() {
        CompletableFuture.runAsync(() -> {
            try {
                restClient.post()
                        .uri("/api/acquisition/opcua/cache/refresh")
                        .header("X-Internal-Service-Secret", internalSecret)
                        .retrieve()
                        .toBodilessEntity();
            } catch (Exception ex) {
                log.warn("[OPC UA] Failed to notify acquisition cache refresh: {}", ex.getMessage());
            }
        });
    }
}

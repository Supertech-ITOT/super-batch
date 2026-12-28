package com.supertech.acquisition.opcua.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.supertech.acquisition.common.dto.ApiResponse;
import com.supertech.acquisition.common.exception.AccessDeniedException;
import com.supertech.acquisition.opcua.cache.OpcUaHistorianCache;
import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.dto.OpcUaReadResponse;
import com.supertech.acquisition.opcua.dto.OpcUaServerStatusResponse;
import com.supertech.acquisition.opcua.service.OpcUaBrowseService;
import com.supertech.acquisition.opcua.service.OpcUaConnectionService;
import com.supertech.acquisition.opcua.service.OpcUaReadService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/acquisition/opcua")
@RequiredArgsConstructor
@Slf4j
public class OpcUaController {
    private final OpcUaConnectionService connectionService;
    private final OpcUaBrowseService browseService;
    private final OpcUaReadService readService;
    private final OpcUaHistorianCache historianCache;

    @Value("${gateway.services.internal-secret}")
    private String internalSecret;

    @PostMapping("/test-connection")
    public ResponseEntity<ApiResponse<OpcUaConnectionTestResponse>> testConnection(
            @Valid @RequestBody OpcUaConnectionTestRequest request) {
        OpcUaConnectionTestResponse response = connectionService.testConnection(request);
        return ResponseEntity.ok(ApiResponse.success("OPC UA connection tested successfully", response));
    }

    @GetMapping("/browse/{serverConfigId}")
    public ResponseEntity<ApiResponse<List<OpcUaBrowseResponse>>> browse(@PathVariable Long serverConfigId,
            @RequestParam(required = false) String nodeId) {
        List<OpcUaBrowseResponse> browseResponse = browseService.browse(serverConfigId, nodeId);
        return ResponseEntity.ok(ApiResponse.success("OPC UA browse node fetched successfully", browseResponse));

    }

    @GetMapping("/read/{serverConfigId}")
    public ResponseEntity<ApiResponse<OpcUaReadResponse>> read(@PathVariable Long serverConfigId,
            @RequestParam String nodeId) {
        OpcUaReadResponse response = readService.read(serverConfigId, nodeId);
        return ResponseEntity.ok(ApiResponse.success("OPC UA node value fetched successfully", response));
    }

    @GetMapping("/available-clients")
    public ResponseEntity<ApiResponse<List<OpcUaConnectionConfig>>> getAvailableClients() {
        List<OpcUaConnectionConfig> clients = connectionService.getAvailableClients();
        return ResponseEntity.ok(ApiResponse.success("Available OPC UA clients fetched successfully", clients));
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<List<OpcUaServerStatusResponse>>> getServerStatuses(
            @RequestParam List<Long> ids) {
        List<OpcUaServerStatusResponse> statuses = connectionService.getServerStatuses(ids);
        return ResponseEntity.ok(ApiResponse.success("OPC UA server statuses fetched successfully", statuses));
    }

    @PostMapping("/cache/refresh")
    public ResponseEntity<ApiResponse<Void>> refreshCache(
            @RequestHeader(value = "X-Internal-Service-Secret", required = false) String providedSecret) {
        if (providedSecret == null || !internalSecret.equals(providedSecret)) {
            throw new AccessDeniedException("Invalid internal service secret");
        }
        historianCache.refresh();
        return ResponseEntity.ok(ApiResponse.success("OPC UA historian cache refreshed successfully", null));
    }

}
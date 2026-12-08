package com.supertech.acquisition.opcua.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.supertech.acquisition.common.dto.ApiResponse;
import com.supertech.acquisition.opcua.client.OpcUaConfigClient;
import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.service.OpcUaConnectionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/acquisition/opcua")
@RequiredArgsConstructor
public class OpcUaConnectionController {

    private final OpcUaConnectionService opcUaConnectionService;
    private final OpcUaConfigClient client;

    @PostMapping("/test-connection")
    public ResponseEntity<ApiResponse<OpcUaConnectionTestResponse>> testConnection(
            @Valid @RequestBody OpcUaConnectionTestRequest request) {
        OpcUaConnectionTestResponse response = opcUaConnectionService.testConnection(request);
        return ResponseEntity.ok(ApiResponse.success("OPC UA connection tested successfully", response));
    }

    @GetMapping("/{serverConfigId}/config")
    public ResponseEntity<ApiResponse<OpcUaConnectionConfig>> getConfig(
            @PathVariable Long serverConfigId) {
        OpcUaConnectionConfig config = client.getConfig(serverConfigId);
        return ResponseEntity.ok(ApiResponse.success("OPC UA configuration fetched successfully", config));
    }

    @GetMapping("/{serverConfigId}/browse")
    public ResponseEntity<ApiResponse<List<OpcUaBrowseResponse>>> getBrowse(
            @PathVariable Long serverConfigId) {
        List<OpcUaBrowseResponse> response = opcUaConnectionService.getBrowse(serverConfigId);
        return ResponseEntity.ok(ApiResponse.success("OPC UA nodes fetched successfully", response));
    }
}
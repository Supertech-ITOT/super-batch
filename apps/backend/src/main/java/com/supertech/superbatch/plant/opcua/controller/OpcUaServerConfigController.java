package com.supertech.superbatch.plant.opcua.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.common.security.UserContextService;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigRequest;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigResponse;
import com.supertech.superbatch.plant.opcua.service.OpcUaServerConfigService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/opcua/server-configs")
@RequiredArgsConstructor
public class OpcUaServerConfigController {
    private final OpcUaServerConfigService opcUaServerConfigService;
    private final UserContextService userContextService;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> create(
            @Valid @RequestBody OpcUaServerConfigRequest request) {
        Long userId = userContextService.getCurrentUserId();
        opcUaServerConfigService.create(request, userId);
        return ResponseEntity.ok(ApiResponse.success("OPC UA server configuration created successfully", null));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<OpcUaServerConfigResponse>>> getAll() {
        List<OpcUaServerConfigResponse> configs = opcUaServerConfigService.getAll();
        return ResponseEntity.ok(ApiResponse.success("All OPC UA server configurations fetched successfully", configs));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OpcUaServerConfigResponse>> getById(
            @PathVariable Long id) {
        OpcUaServerConfigResponse config = opcUaServerConfigService.getById(id);
        return ResponseEntity.ok(ApiResponse.success("OPC UA server configuration fetched successfully", config));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> update(
            @PathVariable Long id,
            @Valid @RequestBody OpcUaServerConfigRequest request) {
        opcUaServerConfigService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("OPC UA server configuration updated successfully", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Long userId = userContextService.getCurrentUserId();
        opcUaServerConfigService.delete(id, userId);
        return ResponseEntity.ok(ApiResponse.success("OPC UA server configuration deleted successfully", null));
    }
}
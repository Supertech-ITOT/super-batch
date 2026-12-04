package com.supertech.acquisition.opcua.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.service.OpcUaConnectionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/internal/opcua")
@RequiredArgsConstructor
public class OpcUaConnectionController {

    private final OpcUaConnectionService opcUaConnectionService;

    @PostMapping("/test-connection")
    public ResponseEntity<OpcUaConnectionTestResponse> testConnection(
            @Valid @RequestBody OpcUaConnectionTestRequest request) {
        return ResponseEntity.ok(opcUaConnectionService.testConnection(request));
    }
}
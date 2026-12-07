package com.supertech.superbatch.manager.permission.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.manager.permission.dto.PermissionCheckRequest;
import com.supertech.superbatch.manager.permission.service.PermissionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/internal/permission")
@RequiredArgsConstructor
public class InternalPermissionController {

    private final PermissionService permissionService;

    @Value("${gateway.internal.secret}")
    private String internalSecret;

    @PostMapping("/check")
    public ResponseEntity<ApiResponse<Boolean>> checkPermission(
            @RequestHeader("X-Internal-Service-Secret") String providedSecret,
            @Valid @RequestBody PermissionCheckRequest request) {

        if (!internalSecret.equals(providedSecret)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        boolean hasAccess = permissionService.hasAccess(request.userId(), request.module());
        return ResponseEntity
                .ok(ApiResponse.success(hasAccess ? "Permission granted" : "Permission denied", hasAccess));
    }
}
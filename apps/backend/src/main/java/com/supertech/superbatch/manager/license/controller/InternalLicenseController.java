package com.supertech.superbatch.manager.license.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.manager.license.service.LicenseService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/internal/license")
@RequiredArgsConstructor
public class InternalLicenseController {

    private final LicenseService licenseService;

    @Value("${gateway.internal.secret}")
    private String internalSecret;

    @GetMapping("/valid")
    public ResponseEntity<ApiResponse<Boolean>> isLicenseValid(
            @RequestHeader("X-Internal-Service-Secret") String providedSecret) {

        if (!internalSecret.equals(providedSecret)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        boolean valid = licenseService.isLicenseValid();
        return ResponseEntity.ok(ApiResponse.success(valid ? "License is valid" : "License is invalid", valid));
    }
}
package com.supertech.superbatch.plant.opcua.dto;

import com.supertech.superbatch.plant.opcua.enums.OpcUaAuthenticationType;
import com.supertech.superbatch.plant.opcua.enums.OpcUaSecurityPolicy;

import jakarta.validation.constraints.*;

public record OpcUaServerConfigRequest(

        @NotBlank(message = "Name is required") @Size(max = 100, message = "Name cannot exceed 100 characters") String name,

        @NotBlank(message = "Endpoint URL is required") @Size(max = 500, message = "Endpoint URL cannot exceed 500 characters") String endpointUrl,

        @NotNull(message = "Authentication type is required") OpcUaAuthenticationType authenticationType,

        @Size(max = 100, message = "Username cannot exceed 100 characters") String username,

        @Size(max = 500, message = "Password cannot exceed 500 characters") String password,

        @NotNull(message = "Security policy is required") OpcUaSecurityPolicy securityPolicy,

        @Positive(message = "Scan rate must be greater than 0") Integer scanRate) {

    public OpcUaServerConfigRequest {
        if (name != null)
            name = name.trim();
        if (endpointUrl != null)
            endpointUrl = endpointUrl.trim();
        if (username != null)
            username = username.trim();
        if (password != null)
            password = password.trim();
        if (scanRate == null)
            scanRate = 1000;
    }
}
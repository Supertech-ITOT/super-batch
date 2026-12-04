package com.supertech.acquisition.opcua.dto;

import jakarta.validation.constraints.NotNull;

public record OpcUaConnectionTestRequest(
        @NotNull Long serverConfigId) {
}
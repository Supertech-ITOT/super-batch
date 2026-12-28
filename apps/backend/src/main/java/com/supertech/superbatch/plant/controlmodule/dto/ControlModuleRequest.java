package com.supertech.superbatch.plant.controlmodule.dto;

import com.supertech.superbatch.plant.controlmodule.enums.ControlModuleType;

import jakarta.validation.constraints.*;
import lombok.Builder;

@Builder
public record ControlModuleRequest(

        @NotBlank(message = "Control module name is required") @Size(max = 255, message = "Control module name cannot exceed 255 characters") String name,

        @NotNull(message = "Control module type is required") ControlModuleType controlModuleType,

        @NotNull(message = "Equipment is required") Long equipmentId) {
}
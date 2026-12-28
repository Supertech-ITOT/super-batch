package com.supertech.superbatch.plant.controlmodule.dto;

import com.supertech.superbatch.plant.controlmodule.enums.ControlModuleType;

import lombok.Builder;

@Builder
public record ControlModuleAudit(
        Long id,
        String name,
        ControlModuleType controlModuleType,
        Long equipmentId,
        String equipmentName) {
}
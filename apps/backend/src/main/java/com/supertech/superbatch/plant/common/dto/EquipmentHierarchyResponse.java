package com.supertech.superbatch.plant.common.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record EquipmentHierarchyResponse(
        Long id,
        String name,
        String type,
        List<EquipmentHierarchyResponse> children) {
}

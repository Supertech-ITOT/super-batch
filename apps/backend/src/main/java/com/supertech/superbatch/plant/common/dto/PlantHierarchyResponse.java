package com.supertech.superbatch.plant.common.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record PlantHierarchyResponse(
                Long id,
                String name,
                String type,
                List<PlantHierarchyResponse> children) {
}
package com.supertech.superbatch.plant.common.service;

import java.util.List;

import com.supertech.superbatch.plant.common.dto.EquipmentHierarchyResponse;

public interface EquipmentHierarchyService {
    List<EquipmentHierarchyResponse> getHierarchy();
}

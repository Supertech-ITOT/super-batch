package com.supertech.superbatch.plant.common.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.supertech.common.dto.ApiResponse;
import com.supertech.superbatch.plant.common.dto.EquipmentHierarchyResponse;
import com.supertech.superbatch.plant.common.service.EquipmentHierarchyService;
import lombok.*;

@RestController
@RequestMapping("/api/plant/equipment-hierarchy")
@RequiredArgsConstructor
public class EquipmentHierarchyController {
    private final EquipmentHierarchyService equipmentHierarchyService;

    @GetMapping("/equipment-hierarchy")
    public ResponseEntity<ApiResponse<List<EquipmentHierarchyResponse>>> getEquipmentHierarchy() {
        List<EquipmentHierarchyResponse> hierarchyResponse = equipmentHierarchyService.getHierarchy();
        return ResponseEntity.ok(ApiResponse.success("Equipment hierarchy fetched successfully", hierarchyResponse));
    }

}

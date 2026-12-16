package com.supertech.superbatch.plant.controlmodule.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.common.security.UserContextService;
import com.supertech.superbatch.plant.controlmodule.dto.BulkUpdateControlModuleRequest;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleRequest;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleResponse;
import com.supertech.superbatch.plant.controlmodule.service.ControlModuleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/control-modules")
@RequiredArgsConstructor
public class ControlModuleController {

    private final ControlModuleService controlModuleService;
    private final UserContextService userContextService;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> create(@Valid @RequestBody ControlModuleRequest request) {
        controlModuleService.create(request);
        return ResponseEntity.ok(ApiResponse.success("Control module created successfully", null));
    }

    @PostMapping("/bulk")
    public ResponseEntity<ApiResponse<Void>> createBulk(@Valid @RequestBody List<ControlModuleRequest> requests) {
        controlModuleService.createBulk(requests);
        return ResponseEntity.ok(ApiResponse.success("Control modules created successfully", null));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ControlModuleResponse>>> getAll() {
        List<ControlModuleResponse> controlModules = controlModuleService.getAll();
        return ResponseEntity.ok(ApiResponse.success("All control modules fetched successfully", controlModules));
    }

    @GetMapping("equipment/{equipmentId}")
    public ResponseEntity<ApiResponse<List<ControlModuleResponse>>> getAllByEquipmentId(
            @PathVariable Long equipmentId) {
        List<ControlModuleResponse> controlModules = controlModuleService.getAllByEquipmentId(equipmentId);
        return ResponseEntity.ok(ApiResponse.success("All control modules fetched successfully", controlModules));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ControlModuleResponse>> getById(@PathVariable Long id) {
        ControlModuleResponse controlModule = controlModuleService.getById(id);
        return ResponseEntity.ok(ApiResponse.success("Control module fetched successfully", controlModule));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> update(
            @PathVariable Long id,
            @Valid @RequestBody ControlModuleRequest request) {
        controlModuleService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("Control module updated successfully", null));
    }

    @PutMapping("/bulk")
    public ResponseEntity<ApiResponse<Void>> updateBulk(
            @Valid @RequestBody BulkUpdateControlModuleRequest request) {
        controlModuleService.updateBulk(request);
        return ResponseEntity.ok(ApiResponse.success("Control module updated successfully", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Long userId = userContextService.getCurrentUserId();
        controlModuleService.delete(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Control module deleted successfully", null));
    }

    @DeleteMapping("/bulk")
    public ResponseEntity<ApiResponse<Void>> deleteBulk(@RequestBody List<Long> ids) {
        Long userId = userContextService.getCurrentUserId();
        controlModuleService.deleteBulk(ids, userId);
        return ResponseEntity.ok(ApiResponse.success("Control modules deleted successfully", null));
    }
}
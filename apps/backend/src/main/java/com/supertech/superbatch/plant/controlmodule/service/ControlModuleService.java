package com.supertech.superbatch.plant.controlmodule.service;

import java.util.List;

import com.supertech.superbatch.plant.controlmodule.dto.BulkUpdateControlModuleRequest;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleRequest;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleResponse;

public interface ControlModuleService {

    void create(ControlModuleRequest request);

    void createBulk(List<ControlModuleRequest> requests);

    List<ControlModuleResponse> getAll();

    List<ControlModuleResponse> getAllByEquipmentId(Long equipmentId);

    ControlModuleResponse getById(Long id);

    void update(Long id, ControlModuleRequest request);

    void updateBulk(BulkUpdateControlModuleRequest request);

    void delete(Long id, Long currentUserId);

    void deleteBulk(List<Long> ids, Long currentUserId);
}
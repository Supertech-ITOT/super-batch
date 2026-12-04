package com.supertech.superbatch.plant.controlmodule.mapper;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleAudit;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleRequest;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleResponse;
import com.supertech.superbatch.plant.controlmodule.entity.ControlModule;
import com.supertech.superbatch.plant.equipment.entity.Equipment;

@Component
public class ControlModuleMapper {

    public ControlModule toEntity(ControlModuleRequest request, Equipment equipment) {
        return ControlModule.builder()
                .name(request.name())
                .description(request.description())
                .controlModuleType(request.controlModuleType())
                .equipment(equipment)
                .build();
    }

    public void updateEntity(ControlModule controlModule, ControlModuleRequest request, Equipment equipment) {
        controlModule.setName(request.name());
        controlModule.setDescription(request.description());
        controlModule.setControlModuleType(request.controlModuleType());
        controlModule.setEquipment(equipment);
    }

    public ControlModuleResponse toResponse(ControlModule controlModule) {
        return ControlModuleResponse.builder()
                .id(controlModule.getId())
                .name(controlModule.getName())
                .description(controlModule.getDescription())
                .controlModuleType(controlModule.getControlModuleType())
                .equipmentId(controlModule.getEquipment().getId())
                .equipmentName(controlModule.getEquipment().getName())
                .build();
    }

    public ControlModuleAudit copy(ControlModule controlModule) {
        return ControlModuleAudit.builder()
                .id(controlModule.getId())
                .name(controlModule.getName())
                .description(controlModule.getDescription())
                .controlModuleType(controlModule.getControlModuleType())
                .equipmentId(controlModule.getEquipment().getId())
                .equipmentName(controlModule.getEquipment().getName())
                .build();
    }
}
package com.supertech.superbatch.plant.common.service.Impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.plant.common.dto.EquipmentHierarchyResponse;
import com.supertech.superbatch.plant.common.service.EquipmentHierarchyService;
import com.supertech.superbatch.plant.controlmodule.entity.ControlModule;
import com.supertech.superbatch.plant.equipment.entity.Equipment;
import com.supertech.superbatch.plant.equipment.repository.EquipmentRepository;
import com.supertech.superbatch.plant.tag.entity.Tag;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@RequiresPermission(ModuleType.PLANT_MODEL)
@RequiresLicense()
public class EquipmentHierarchyServiceImpl implements EquipmentHierarchyService {

        private final EquipmentRepository equipmentRepository;

        @Override
        public List<EquipmentHierarchyResponse> getHierarchy() {

                return equipmentRepository.findAllHierarchy()
                                .stream()
                                .map(this::mapEquipment)
                                .toList();
        }

        private EquipmentHierarchyResponse mapEquipment(Equipment equipment) {

                return EquipmentHierarchyResponse.builder()
                                .id(equipment.getId())
                                .name(equipment.getName())
                                .type("equipment")
                                .children(equipment.getControlModules() == null
                                                ? List.of()
                                                : equipment.getControlModules()
                                                                .stream()
                                                                .filter(cm -> !cm.isDeleted())
                                                                .map(this::mapControlModule)
                                                                .toList())
                                .build();
        }

        private EquipmentHierarchyResponse mapControlModule(ControlModule controlModule) {
                return EquipmentHierarchyResponse.builder()
                                .id(controlModule.getId())
                                .name(controlModule.getName())
                                .type("controlModule")
                                .children(controlModule.getTags() == null
                                                ? List.of()
                                                : controlModule.getTags()
                                                                .stream()
                                                                .filter(tag -> !tag.isDeleted())
                                                                .map(this::mapTag)
                                                                .toList())
                                .build();
        }

        private EquipmentHierarchyResponse mapTag(Tag tag) {
                return EquipmentHierarchyResponse.builder()
                                .id(tag.getId())
                                .name(tag.getTagName())
                                .type("tag")
                                .children(List.of())
                                .build();
        }
}
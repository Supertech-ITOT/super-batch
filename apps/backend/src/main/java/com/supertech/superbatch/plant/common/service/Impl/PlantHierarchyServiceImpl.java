package com.supertech.superbatch.plant.common.service.Impl;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

import com.supertech.superbatch.common.util.NaturalOrderComparator;
import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.plant.area.entity.Area;
import com.supertech.superbatch.plant.common.dto.PlantHierarchyResponse;
import com.supertech.superbatch.plant.common.service.PlantHierarchyService;
import com.supertech.superbatch.plant.equipment.entity.Equipment;
import com.supertech.superbatch.plant.plant.entity.Plant;
import com.supertech.superbatch.plant.plant.repository.PlantRepository;
import com.supertech.superbatch.plant.unit.entity.Unit;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@RequiresPermission(ModuleType.PLANT_MODEL)
@RequiresLicense()
public class PlantHierarchyServiceImpl implements PlantHierarchyService {

        private static final Comparator<PlantHierarchyResponse> BY_NAME = Comparator.comparing(
                        PlantHierarchyResponse::name, NaturalOrderComparator.STRING_COMPARATOR);

        private final PlantRepository plantRepository;

        @Override
        public List<PlantHierarchyResponse> getHierarchy() {
                return plantRepository.findAllHierarchy()
                                .stream()
                                .map(this::mapPlant)
                                .sorted(BY_NAME)
                                .toList();
        }

        private PlantHierarchyResponse mapPlant(Plant plant) {
                return PlantHierarchyResponse.builder()
                                .id(plant.getId())
                                .name(plant.getName())
                                .type("plant")
                                .children(plant.getAreas() == null
                                                ? List.of()
                                                : plant.getAreas().stream()
                                                                .filter(area -> !area.isDeleted())
                                                                .map(this::mapArea)
                                                                .sorted(BY_NAME)
                                                                .toList())
                                .build();
        }

        private PlantHierarchyResponse mapArea(Area area) {
                return PlantHierarchyResponse.builder()
                                .id(area.getId())
                                .name(area.getName())
                                .type("area")
                                .children(area.getUnits() == null
                                                ? List.of()
                                                : area.getUnits().stream()
                                                                .filter(unit -> !unit.isDeleted())
                                                                .map(this::mapUnit)
                                                                .sorted(BY_NAME)
                                                                .toList())
                                .build();
        }

        private PlantHierarchyResponse mapUnit(Unit unit) {
                return PlantHierarchyResponse.builder()
                                .id(unit.getId())
                                .name(unit.getName())
                                .type("unit")
                                .children(unit.getEquipments() == null
                                                ? List.of()
                                                : unit.getEquipments().stream()
                                                                .filter(equipment -> !equipment.isDeleted())
                                                                .map(this::mapEquipment)
                                                                .sorted(BY_NAME)
                                                                .toList())
                                .build();
        }

        private PlantHierarchyResponse mapEquipment(Equipment equipment) {
                return PlantHierarchyResponse.builder()
                                .id(equipment.getId())
                                .name(equipment.getName())
                                .type("equipment")
                                .children(List.of())
                                .build();
        }
}

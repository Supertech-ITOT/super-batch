package com.supertech.superbatch.plant.controlmodule.validation;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.plant.controlmodule.repository.ControlModuleRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ControlModuleValidator {
    private final ControlModuleRepository controlModuleRepository;

    public void validateDuplicateName(Long equipmentId, String name, Long id) {
        boolean exists = id == null
                ? controlModuleRepository
                        .existsByEquipmentIdAndNameIgnoreCaseAndDeletedFalse(equipmentId, name)
                : controlModuleRepository
                        .existsByEquipmentIdAndNameIgnoreCaseAndDeletedFalseAndIdNot(
                                equipmentId, name, id);

        if (exists) {
            throw new BadRequestException("Control module name already exists for this equipment");
        }
    }
}

package com.supertech.superbatch.plant.controlmodule.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.supertech.superbatch.plant.controlmodule.entity.ControlModule;

public interface ControlModuleRepository extends JpaRepository<ControlModule, Long> {
        List<ControlModule> findByEquipmentIdAndDeletedFalse(Long equipmentId);

        List<ControlModule> findByIdInAndDeletedFalse(Collection<Long> ids);

        List<ControlModule> findByDeletedFalse();

        Optional<ControlModule> findByIdAndDeletedFalse(Long id);

        boolean existsByEquipmentIdAndNameIgnoreCaseAndDeletedFalse(Long equipmentId, String name);

        boolean existsByEquipmentIdAndNameIgnoreCaseAndDeletedFalseAndIdNot(Long equipmentId, String name, Long id);

        List<ControlModule> findByEquipmentIdInAndDeletedFalse(Collection<Long> equipmentIds);

}

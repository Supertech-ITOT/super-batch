package com.supertech.superbatch.plant.controlmodule.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.audit.dto.BatchAuditRequest;
import com.supertech.superbatch.audit.enums.BatchAuditAction;
import com.supertech.superbatch.audit.service.BatchAuditService;
import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.exception.ResourceNotFoundException;
import com.supertech.superbatch.manager.module.enums.EntityType;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.manager.user.entity.User;
import com.supertech.superbatch.manager.user.repository.UserRepository;
import com.supertech.superbatch.plant.controlmodule.dto.BulkUpdateControlModuleRequest;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleAudit;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleRequest;
import com.supertech.superbatch.plant.controlmodule.dto.ControlModuleResponse;
import com.supertech.superbatch.plant.controlmodule.entity.ControlModule;
import com.supertech.superbatch.plant.controlmodule.mapper.ControlModuleMapper;
import com.supertech.superbatch.plant.controlmodule.repository.ControlModuleRepository;
import com.supertech.superbatch.plant.controlmodule.service.ControlModuleService;
import com.supertech.superbatch.plant.controlmodule.validation.ControlModuleValidator;
import com.supertech.superbatch.plant.equipment.entity.Equipment;
import com.supertech.superbatch.plant.equipment.repository.EquipmentRepository;
import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.tag.repository.TagRepository;

import lombok.RequiredArgsConstructor;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ControlModuleServiceImpl implements ControlModuleService {
    private final ControlModuleRepository controlModuleRepository;
    private final EquipmentRepository equipmentRepository;
    private final ControlModuleMapper controlModuleMapper;
    private final UserRepository userRepository;
    private final ControlModuleValidator controlModuleValidator;
    private final TagRepository tagRepository;
    private final BatchAuditService batchAuditService;

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void create(ControlModuleRequest request) {
        Equipment equipment = getEquipment(request.equipmentId());
        controlModuleValidator.validateDuplicateName(equipment.getId(), request.name(), null);
        ControlModule controlModule = controlModuleMapper.toEntity(request, equipment);
        controlModuleRepository.save(controlModule);
        audit(BatchAuditAction.CREATED, null, controlModuleMapper.copy(controlModule));
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void createBulk(List<ControlModuleRequest> requests) {
        List<ControlModule> controlModules = requests.stream()
                .map(request -> {
                    Equipment equipment = getEquipment(request.equipmentId());
                    controlModuleValidator.validateDuplicateName(equipment.getId(), request.name(), null);
                    return controlModuleMapper.toEntity(request, equipment);
                })
                .toList();
        controlModuleRepository.saveAll(controlModules);
        controlModules.forEach(
                controlModule -> audit(BatchAuditAction.CREATED, null, controlModuleMapper.copy(controlModule)));
    }

    @Override
    public List<ControlModuleResponse> getAll() {
        return controlModuleRepository.findByDeletedFalse()
                .stream()
                .map(controlModuleMapper::toResponse)
                .toList();
    }

    @Override
    public List<ControlModuleResponse> getAllByEquipmentId(Long equipmentId) {
        return controlModuleRepository.findByEquipmentIdAndDeletedFalse(equipmentId)
                .stream()
                .map(controlModuleMapper::toResponse)
                .toList();
    }

    @Override
    public ControlModuleResponse getById(Long id) {
        return controlModuleMapper.toResponse(getControlModule(id));
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void update(Long id, ControlModuleRequest request) {
        ControlModule controlModule = getControlModule(id);
        Equipment equipment = getEquipment(request.equipmentId());
        controlModuleValidator.validateDuplicateName(equipment.getId(), request.name(), id);
        ControlModuleAudit oldData = controlModuleMapper.copy(controlModule);
        controlModuleMapper.updateEntity(controlModule, request, equipment);
        controlModuleRepository.save(controlModule);
        audit(BatchAuditAction.UPDATED, oldData, controlModuleMapper.copy(controlModule));
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void delete(Long id, Long currentUserId) {
        User deletedBy = getUser(currentUserId);
        LocalDateTime deletedAt = LocalDateTime.now();
        ControlModule controlModule = getControlModule(id);
        audit(BatchAuditAction.DELETED, controlModuleMapper.copy(controlModule), null);
        List<Tag> tags = tagRepository.findByControlModuleIdAndDeletedFalse(id);
        softDelete(controlModule, deletedBy, deletedAt);
        softDeleteTags(tags, deletedBy, deletedAt);
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void deleteBulk(List<Long> ids, Long currentUserId) {
        User deletedBy = getUser(currentUserId);
        LocalDateTime deletedAt = LocalDateTime.now();
        List<ControlModule> controlModules = controlModuleRepository.findByIdInAndDeletedFalse(ids);
        if (controlModules.size() != ids.stream().distinct().count()) {
            throw new ResourceNotFoundException("One or more control modules not found.");
        }
        controlModules.forEach(
                controlModule -> audit(BatchAuditAction.DELETED, controlModuleMapper.copy(controlModule), null));
        List<Long> controlModuleIds = controlModules.stream().map(ControlModule::getId).toList();
        List<Tag> tags = controlModuleIds.isEmpty()
                ? List.of()
                : tagRepository.findByControlModuleIdInAndDeletedFalse(controlModuleIds);
        controlModules.forEach(controlModule -> softDelete(controlModule, deletedBy, deletedAt));
        softDeleteTags(tags, deletedBy, deletedAt);
    }

    private void softDelete(ControlModule controlModule, User deletedBy, LocalDateTime deletedAt) {
        controlModule.setDeleted(true);
        controlModule.setDeletedAt(deletedAt);
        controlModule.setDeletedBy(deletedBy);
    }

    private void softDeleteTags(List<Tag> tags, User deletedBy, LocalDateTime deletedAt) {
        tags.forEach(tag -> {
            tag.setDeleted(true);
            tag.setDeletedAt(deletedAt);
            tag.setDeletedBy(deletedBy);
        });
    }

    private ControlModule getControlModule(Long id) {
        return controlModuleRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Control module not found"));
    }

    private Equipment getEquipment(Long id) {
        return equipmentRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found"));
    }

    private User getUser(Long id) {
        return userRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    private void audit(BatchAuditAction action, ControlModuleAudit oldData, ControlModuleAudit newData) {
        batchAuditService.save(
                BatchAuditRequest.builder()
                        .entity(EntityType.CONTROL_MODULE)
                        .module(ModuleType.PLANT_MODEL)
                        .action(action)
                        .oldData(oldData)
                        .newData(newData)
                        .build());
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void updateBulk(BulkUpdateControlModuleRequest request) {

        List<Long> ids = request.ids();
        List<ControlModuleRequest> requests = request.controlModules();

        if (ids.size() != requests.size()) {
            throw new BadRequestException(
                    "Number of control module IDs must match number of update requests.");
        }

        if (ids.stream().distinct().count() != ids.size()) {
            throw new BadRequestException(
                    "Duplicate control module IDs are not allowed.");
        }

        // Fetch all control modules in one query.
        List<ControlModule> controlModules = controlModuleRepository.findByIdInAndDeletedFalse(ids);

        if (controlModules.size() != ids.size()) {
            throw new ResourceNotFoundException(
                    "One or more control modules not found.");
        }

        // Map control modules by ID.
        Map<Long, ControlModule> controlModuleMap = controlModules.stream()
                .collect(Collectors.toMap(
                        ControlModule::getId,
                        Function.identity()));

        // Collect unique equipment IDs.
        Set<Long> equipmentIds = requests.stream()
                .map(ControlModuleRequest::equipmentId)
                .collect(Collectors.toSet());

        // Fetch all equipment in one query.
        Map<Long, Equipment> equipmentMap = equipmentRepository
                .findByIdInAndDeletedFalse(equipmentIds)
                .stream()
                .collect(Collectors.toMap(
                        Equipment::getId,
                        Function.identity()));

        if (equipmentMap.size() != equipmentIds.size()) {
            throw new ResourceNotFoundException(
                    "One or more equipment records not found.");
        }

        // Update entities and create audit records.
        int index = 0;

        for (Long id : ids) {

            ControlModuleRequest controlModuleRequest = requests.get(index++);

            ControlModule controlModule = controlModuleMap.get(id);

            Equipment equipment = equipmentMap.get(
                    controlModuleRequest.equipmentId());

            controlModuleValidator.validateDuplicateName(
                    equipment.getId(),
                    controlModuleRequest.name(),
                    id);

            ControlModuleAudit oldData = controlModuleMapper.copy(controlModule);

            controlModuleMapper.updateEntity(
                    controlModule,
                    controlModuleRequest,
                    equipment);

            ControlModuleAudit newData = controlModuleMapper.copy(controlModule);

            audit(BatchAuditAction.UPDATED, oldData, newData);
        }

        // Save all updated control modules.
        controlModuleRepository.saveAll(controlModules);
    }

}
package com.supertech.superbatch.plant.tag.service.impl;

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
import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.EntityType;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.manager.user.entity.User;
import com.supertech.superbatch.manager.user.repository.UserRepository;
import com.supertech.superbatch.plant.controlmodule.entity.ControlModule;
import com.supertech.superbatch.plant.controlmodule.repository.ControlModuleRepository;
import com.supertech.superbatch.plant.opcua.entity.OpcUaServerConfig;
import com.supertech.superbatch.plant.opcua.notifier.AcquisitionCacheNotifier;
import com.supertech.superbatch.plant.opcua.repository.OpcUaServerConfigRepository;
import com.supertech.superbatch.plant.tag.dto.BulkUpdateTagRequest;
import com.supertech.superbatch.plant.tag.dto.TagAudit;
import com.supertech.superbatch.plant.tag.dto.TagRequest;
import com.supertech.superbatch.plant.tag.dto.TagResponse;
import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.tag.mapper.TagMapper;
import com.supertech.superbatch.plant.tag.repository.TagRepository;
import com.supertech.superbatch.plant.tag.service.TagService;
import com.supertech.superbatch.plant.tag.validation.TagValidator;

import lombok.RequiredArgsConstructor;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
@RequiresLicense()
public class TagServiceImpl implements TagService {
    private final TagRepository tagRepository;
    private final ControlModuleRepository controlModuleRepository;
    private final UserRepository userRepository;
    private final TagMapper tagMapper;
    private final TagValidator tagValidator;
    private final BatchAuditService batchAuditService;
    private final OpcUaServerConfigRepository opcUaServerConfigRepository;
    private final AcquisitionCacheNotifier acquisitionCacheNotifier;

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void create(TagRequest request) {
        ControlModule controlModule = getControlModule(request.controlModuleId());
        OpcUaServerConfig opcUaServerConfig = getOpcUaServerConfig(request.opcUaServerConfigId());
        tagValidator.validateDuplicateTagName(controlModule.getId(), request.tagName(), null);
        tagValidator.validateDuplicateNodeId(opcUaServerConfig.getId(), request.nodeId(), null);
        tagValidator.validateHistorization(request);
        Tag tag = tagMapper.toEntity(request, controlModule, opcUaServerConfig);
        tagRepository.save(tag);
        audit(BatchAuditAction.CREATED, null, tagMapper.copy(tag));
        acquisitionCacheNotifier.notifyRefresh();
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void createBulk(List<TagRequest> requests) {
        List<Tag> tags = requests.stream()
                .map(request -> {
                    ControlModule controlModule = getControlModule(request.controlModuleId());
                    OpcUaServerConfig opcUaServerConfig = getOpcUaServerConfig(request.opcUaServerConfigId());
                    tagValidator.validateDuplicateTagName(controlModule.getId(), request.tagName(), null);
                    tagValidator.validateDuplicateNodeId(opcUaServerConfig.getId(), request.nodeId(), null);
                    tagValidator.validateHistorization(request);
                    return tagMapper.toEntity(request, controlModule, opcUaServerConfig);
                })
                .toList();
        tagRepository.saveAll(tags);
        tags.forEach(tag -> audit(BatchAuditAction.CREATED, null, tagMapper.copy(tag)));
        acquisitionCacheNotifier.notifyRefresh();
    }

    @Override
    public List<TagResponse> getAll() {
        return tagRepository.findByDeletedFalse()
                .stream()
                .map(tagMapper::toResponse)
                .toList();
    }

    @Override
    public List<TagResponse> getAllByControlModuleId(Long controlModuleId) {
        return tagRepository.findByControlModuleIdAndDeletedFalse(controlModuleId)
                .stream()
                .map(tagMapper::toResponse)
                .toList();
    }

    @Override
    public TagResponse getById(Long id) {
        return tagMapper.toResponse(getTag(id));
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void update(Long id, TagRequest request) {
        Tag tag = getTag(id);
        ControlModule controlModule = getControlModule(request.controlModuleId());
        OpcUaServerConfig opcUaServerConfig = getOpcUaServerConfig(request.opcUaServerConfigId());
        tagValidator.validateDuplicateTagName(controlModule.getId(), request.tagName(), id);
        tagValidator.validateDuplicateNodeId(opcUaServerConfig.getId(), request.nodeId(), id);
        tagValidator.validateHistorization(request);
        TagAudit oldData = tagMapper.copy(tag);
        tagMapper.updateEntity(tag, request, controlModule, opcUaServerConfig);
        tagRepository.save(tag);
        audit(BatchAuditAction.UPDATED, oldData, tagMapper.copy(tag));
        acquisitionCacheNotifier.notifyRefresh();
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void delete(Long id, Long currentUserId) {
        User deletedBy = getUser(currentUserId);
        Tag tag = getTag(id);
        audit(BatchAuditAction.DELETED, tagMapper.copy(tag), null);
        softDelete(tag, deletedBy, LocalDateTime.now());
        acquisitionCacheNotifier.notifyRefresh();
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void deleteBulk(List<Long> ids, Long currentUserId) {
        User deletedBy = getUser(currentUserId);
        LocalDateTime deletedAt = LocalDateTime.now();
        List<Tag> tags = tagRepository.findByIdInAndDeletedFalse(ids);
        if (tags.size() != ids.stream().distinct().count()) {
            throw new ResourceNotFoundException("One or more tags not found.");
        }
        tags.forEach(tag -> audit(BatchAuditAction.DELETED, tagMapper.copy(tag), null));
        tags.forEach(tag -> softDelete(tag, deletedBy, deletedAt));
        acquisitionCacheNotifier.notifyRefresh();
    }

    private void softDelete(Tag tag, User deletedBy, LocalDateTime deletedAt) {
        tag.setDeleted(true);
        tag.setDeletedAt(deletedAt);
        tag.setDeletedBy(deletedBy);
    }

    private Tag getTag(Long id) {
        return tagRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));
    }

    private OpcUaServerConfig getOpcUaServerConfig(Long id) {
        return opcUaServerConfigRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("OPC UA Server not found"));
    }

    private ControlModule getControlModule(Long id) {
        return controlModuleRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Control module not found"));
    }

    private User getUser(Long id) {
        return userRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    private void audit(BatchAuditAction action, TagAudit oldData, TagAudit newData) {
        batchAuditService.save(
                BatchAuditRequest.builder()
                        .entity(EntityType.TAG)
                        .module(ModuleType.PLANT_MODEL)
                        .action(action)
                        .oldData(oldData)
                        .newData(newData)
                        .build());
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void updateBulk(BulkUpdateTagRequest request) {

        List<Long> ids = request.ids();
        List<TagRequest> requests = request.tag();

        if (ids.size() != requests.size()) {
            throw new BadRequestException(
                    "Number of tag IDs must match number of update requests.");
        }

        if (ids.stream().distinct().count() != ids.size()) {
            throw new BadRequestException(
                    "Duplicate tag IDs are not allowed.");
        }

        // Fetch all tags in one query.
        List<Tag> tags = tagRepository.findByIdInAndDeletedFalse(ids);

        if (tags.size() != ids.size()) {
            throw new ResourceNotFoundException(
                    "One or more tags not found.");
        }

        // Map tags by ID.
        Map<Long, Tag> tagMap = tags.stream()
                .collect(Collectors.toMap(
                        Tag::getId,
                        Function.identity()));

        // Collect unique Control Module IDs.
        Set<Long> controlModuleIds = requests.stream()
                .map(TagRequest::controlModuleId)
                .collect(Collectors.toSet());

        // Fetch all Control Modules in one query.
        Map<Long, ControlModule> controlModuleMap = controlModuleRepository
                .findByIdInAndDeletedFalse(controlModuleIds)
                .stream()
                .collect(Collectors.toMap(
                        ControlModule::getId,
                        Function.identity()));

        if (controlModuleMap.size() != controlModuleIds.size()) {
            throw new ResourceNotFoundException(
                    "One or more control modules not found.");
        }

        // Collect unique OPC UA Server Config IDs.
        Set<Long> opcUaServerConfigIds = requests.stream()
                .map(TagRequest::opcUaServerConfigId)
                .collect(Collectors.toSet());

        // Fetch all OPC UA Server Configs in one query.
        Map<Long, OpcUaServerConfig> opcUaServerConfigMap = opcUaServerConfigRepository
                .findByIdInAndDeletedFalse(opcUaServerConfigIds)
                .stream()
                .collect(Collectors.toMap(
                        OpcUaServerConfig::getId,
                        Function.identity()));

        if (opcUaServerConfigMap.size() != opcUaServerConfigIds.size()) {
            Set<Long> missingIds = opcUaServerConfigIds.stream()
                    .filter(configId -> !opcUaServerConfigMap.containsKey(configId))
                    .collect(Collectors.toSet());
            throw new ResourceNotFoundException(
                    "One or more OPC UA Server configurations not found: " + missingIds);
        }

        // Update tags and create audit records.
        int index = 0;

        for (Long id : ids) {

            TagRequest tagRequest = requests.get(index++);

            Tag tag = tagMap.get(id);

            ControlModule controlModule = controlModuleMap.get(
                    tagRequest.controlModuleId());

            OpcUaServerConfig opcUaServerConfig = opcUaServerConfigMap.get(
                    tagRequest.opcUaServerConfigId());

            tagValidator.validateDuplicateTagName(
                    controlModule.getId(),
                    tagRequest.tagName(),
                    id);
            tagValidator.validateDuplicateNodeId(
                    opcUaServerConfig.getId(),
                    tagRequest.nodeId(),
                    id);
            tagValidator.validateHistorization(tagRequest);

            TagAudit oldData = tagMapper.copy(tag);

            tagMapper.updateEntity(
                    tag,
                    tagRequest,
                    controlModule,
                    opcUaServerConfig);

            TagAudit newData = tagMapper.copy(tag);

            audit(BatchAuditAction.UPDATED, oldData, newData);
        }

        // Save all updated tags.
        tagRepository.saveAll(tags);
        acquisitionCacheNotifier.notifyRefresh();
    }

}
package com.supertech.superbatch.plant.opcua.service.impl;

import java.time.LocalDateTime;
import java.util.List;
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
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigAudit;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigRequest;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigResponse;
import com.supertech.superbatch.plant.opcua.entity.OpcUaServerConfig;
import com.supertech.superbatch.plant.opcua.mapper.OpcUaServerConfigMapper;
import com.supertech.superbatch.plant.opcua.notifier.AcquisitionCacheNotifier;
import com.supertech.superbatch.plant.opcua.repository.OpcUaServerConfigRepository;
import com.supertech.superbatch.plant.opcua.service.OpcUaServerConfigService;
import com.supertech.superbatch.plant.opcua.validation.OpcUaServerConfigValidator;
import com.supertech.superbatch.plant.tag.repository.TagRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@RequiresLicense()
public class OpcUaServerConfigServiceImpl implements OpcUaServerConfigService {
    private final OpcUaServerConfigRepository opcUaServerConfigRepository;
    private final TagRepository tagRepository;
    private final UserRepository userRepository;
    private final OpcUaServerConfigValidator opcUaServerValidator;
    private final OpcUaServerConfigMapper opcUaServerConfigMapper;
    private final BatchAuditService batchAuditService;
    private final AcquisitionCacheNotifier acquisitionCacheNotifier;

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void create(OpcUaServerConfigRequest request, Long currentUserId) {
        opcUaServerValidator.validateName(request.name(), null);
        opcUaServerValidator.validateAuthentication(request.authenticationType(), request.username(),
                request.password());
        OpcUaServerConfig opcUaServerConfig = opcUaServerConfigMapper.toEntity(request);
        opcUaServerConfigRepository.save(opcUaServerConfig);
        audit(BatchAuditAction.CREATED, null, opcUaServerConfigMapper.copy(opcUaServerConfig));
        acquisitionCacheNotifier.notifyRefresh();
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void update(Long id, OpcUaServerConfigRequest request) {
        OpcUaServerConfig opcUaServerConfig = getActiveConfig(id);
        opcUaServerValidator.validateName(request.name(), id);
        String effectivePassword = request.password() == null || request.password().isBlank()
                ? opcUaServerConfig.getPassword()
                : request.password();
        opcUaServerValidator.validateAuthentication(request.authenticationType(), request.username(),
                effectivePassword);
        OpcUaServerConfigAudit oldData = opcUaServerConfigMapper.copy(opcUaServerConfig);
        opcUaServerConfigMapper.updateEntity(opcUaServerConfig, request);
        opcUaServerConfigRepository.save(opcUaServerConfig);
        audit(BatchAuditAction.UPDATED, oldData, opcUaServerConfigMapper.copy(opcUaServerConfig));
        acquisitionCacheNotifier.notifyRefresh();

    }

    @Override
    public List<OpcUaServerConfigResponse> getAll() {
        return opcUaServerConfigRepository.findAllByDeletedFalseOrderById()
                .stream()
                .map(opcUaServerConfigMapper::toResponse)
                .toList();
    }

    @Override
    public OpcUaServerConfigResponse getById(Long id) {
        return opcUaServerConfigMapper.toResponse(getActiveConfig(id));
    }

    @Override
    @Transactional
    @RequiresPermission(ModuleType.PLANT_MODEL)
    public void delete(Long id, Long currentUserId) {
        OpcUaServerConfig opcUaServerConfig = getActiveConfig(id);
        if (tagRepository.existsByOpcUaServerConfigIdAndDeletedFalse(id)) {
            throw new BadRequestException("Cannot delete OPC UA server because it is assigned to active tags.");
        }
        audit(BatchAuditAction.DELETED, opcUaServerConfigMapper.copy(opcUaServerConfig), null);
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        opcUaServerConfig.setDeleted(true);
        opcUaServerConfig.setDeletedAt(LocalDateTime.now());
        opcUaServerConfig.setDeletedBy(user);
        acquisitionCacheNotifier.notifyRefresh();
    }

    private OpcUaServerConfig getActiveConfig(Long id) {
        return opcUaServerConfigRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("OPC UA server configuration not found"));
    }

    private void audit(BatchAuditAction action, OpcUaServerConfigAudit oldData, OpcUaServerConfigAudit newData) {
        batchAuditService.save(
                BatchAuditRequest.builder()
                        .entity(EntityType.OPCUA_SERVER_CONFIG)
                        .module(ModuleType.PLANT_MODEL)
                        .action(action)
                        .oldData(oldData)
                        .newData(newData)
                        .build());
    }

}
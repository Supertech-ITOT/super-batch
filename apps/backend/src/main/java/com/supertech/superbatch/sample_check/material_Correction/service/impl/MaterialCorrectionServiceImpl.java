package com.supertech.superbatch.sample_check.material_correction.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.audit.dto.BatchAuditRequest;
import com.supertech.superbatch.audit.enums.BatchAuditAction;
import com.supertech.superbatch.audit.service.BatchAuditService;
import com.supertech.superbatch.batch.batch.entity.Batch;
import com.supertech.superbatch.batch.batch.repository.BatchRepository;
import com.supertech.superbatch.batch.batch_sop.entity.BatchSOP;
import com.supertech.superbatch.batch.batch_sop.enums.BatchSOPStatus;
import com.supertech.superbatch.batch.batch_sop.repository.BatchSOPRepository;
import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.exception.ResourceNotFoundException;
import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.EntityType;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.plant.material.entity.Material;
import com.supertech.superbatch.plant.material.repository.MaterialRepository;
import com.supertech.superbatch.plant.transition.enums.TransitionType;
import com.supertech.superbatch.sample_check.material_correction.dto.MaterialCorrectionRequest;
import com.supertech.superbatch.sample_check.material_correction.dto.MaterialCorrectionResponse;
import com.supertech.superbatch.sample_check.material_correction.entity.MaterialCorrection;
import com.supertech.superbatch.sample_check.material_correction.mapper.MaterialCorrectionMapper;
import com.supertech.superbatch.sample_check.material_correction.repository.MaterialCorrectionRepository;
import com.supertech.superbatch.sample_check.material_correction.service.MaterialCorrectionService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@RequiresLicense
@Transactional(readOnly = true)
public class MaterialCorrectionServiceImpl implements MaterialCorrectionService {
        private final MaterialCorrectionRepository materialCorrectionRepository;
        private final BatchRepository batchRepository;
        private final BatchSOPRepository batchSOPRepository;
        private final MaterialRepository materialRepository;
        private final MaterialCorrectionMapper materialCorrectionMapper;
        private final BatchAuditService batchAuditService;

        @Override
        @Transactional
        @RequiresPermission(ModuleType.BATCH)
        public void create(MaterialCorrectionRequest request, Long id) {
                Batch batch = batchRepository.findByIdWithRelation(id)
                .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));

        BatchSOP batchSOP = batchSOPRepository
                .findFirstByBatch_IdAndStatusOrderByStepNoDesc(id,BatchSOPStatus.IN_PROGRESS)
                .orElseThrow(() -> new ResourceNotFoundException("Step not found."));
                if (!batchSOP.getTransition().getName().equals(TransitionType.SAMPLE_CHECK.getDisplayName())) {
                        throw new BadRequestException(
                                        "Material Correction cannot be added as it is not a Sample Check Transition.");
                }
                Material material = materialRepository
                                .findByIdAndDeletedFalse(request.materialId())
                                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));

                Integer maxLoop = materialCorrectionRepository.findMaxLoopByBatchIdAndBatchSOPIdAndMaterialId(
                                batch.getId(),
                                batchSOP.getId(),
                                material.getId());
                Integer loop = maxLoop + 1;
                MaterialCorrection correction = materialCorrectionMapper.toEntity(batch, batchSOP, material,
                                request.qty(), loop);
                materialCorrectionRepository.save(correction);

                batchAuditService.save(BatchAuditRequest.builder()
                                .entity(EntityType.MATERIAL_CORRECTION)
                                .module(ModuleType.BATCH)
                                .action(BatchAuditAction.CREATED)
                                .newData(Map.of(
                                                "batchNo", batch.getBatchNo(),
                                                "stepNo", batchSOP.getStepNo(),
                                                "material", material.getName(),
                                                "qty", request.qty(),
                                                "loop", loop))
                                .build());
        }

        @Override
        public List<MaterialCorrectionResponse> getById(Long id) {
                  Batch batch = batchRepository.findByIdWithRelation(id)
                .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
                 BatchSOP batchSOP = batchSOPRepository
                .findFirstByBatch_IdAndStatusOrderByStepNoDesc(id,BatchSOPStatus.IN_PROGRESS)
                .orElseThrow(() -> new ResourceNotFoundException("Step not found."));
                return materialCorrectionRepository
                                .findByBatch_BatchNoAndBatchSOP_StepNoOrderByLoopAscSampleDateTimeAscIdAsc(batch.getBatchNo(),
                                                batchSOP.getStepNo())
                                .stream()
                                .map(materialCorrectionMapper::toResponse)
                                .toList();
        }
}

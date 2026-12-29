package com.supertech.superbatch.sample_check.batch_check.service.impl;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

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
import com.supertech.superbatch.plant.transition.enums.TransitionType;
import com.supertech.superbatch.sample_check.batch_check.dto.BatchCheckRequest;
import com.supertech.superbatch.sample_check.batch_check.dto.BatchCheckResponse;
import com.supertech.superbatch.sample_check.batch_check.dto.BatchCheckResultRequest;
import com.supertech.superbatch.sample_check.batch_check.entity.BatchCheck;
import com.supertech.superbatch.sample_check.batch_check.mapper.BatchCheckMapper;
import com.supertech.superbatch.sample_check.batch_check.repository.BatchCheckRepository;
import com.supertech.superbatch.sample_check.batch_check.service.BatchCheckService;
import com.supertech.superbatch.sample_check.batch_check.validation.BatchCheckValidator;
import com.supertech.superbatch.sample_check.batch_check_result.entity.BatchCheckResult;
import com.supertech.superbatch.sample_check.batch_check_result.repository.BatchCheckResultRepository;
import com.supertech.superbatch.sample_check.check_parameter.entity.CheckParameter;
import com.supertech.superbatch.sample_check.check_parameter.repository.CheckParameterRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@RequiresLicense
@Transactional(readOnly = true)
public class BatchCheckServiceImpl implements BatchCheckService {

        private final BatchRepository batchRepository;
        private final BatchSOPRepository batchSOPRepository;
        private final CheckParameterRepository checkParameterRepository;
        private final BatchCheckRepository batchCheckRepository;
        private final BatchCheckResultRepository batchCheckResultRepository;
        private final BatchCheckMapper batchCheckMapper;
        private final BatchCheckValidator batchCheckValidator;
        private final BatchAuditService batchAuditService;

        @Override
        @Transactional
        @RequiresPermission(ModuleType.BATCH)
        public void create(BatchCheckRequest request, Long batchId) {
                Batch batch = batchRepository.findByIdWithRelation(batchId)
                                .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));

                BatchSOP batchSOP = batchSOPRepository
                                .findFirstByBatch_IdAndStatusOrderByStepNoDesc(batchId, BatchSOPStatus.IN_PROGRESS)
                                .orElseThrow(() -> new ResourceNotFoundException("Step not found."));

                if (!batchSOP.getTransition().getName().equals(TransitionType.SAMPLE_CHECK.getDisplayName())) {
                        throw new BadRequestException(
                                        "Batch Check cannot be added as it is not a Sample Check Transition.");
                }

                Set<BatchCheckResult> results = new HashSet<>();

                for (BatchCheckResultRequest requestResult : request.results()) {

                        CheckParameter checkParameter = checkParameterRepository
                                        .findByIdAndDeletedFalse(requestResult.checkParameterId())
                                        .orElseThrow(() -> new ResourceNotFoundException("Check Parameter not found."));

                        Integer maxLoop = batchCheckResultRepository
                                        .findMaxLoopByBatchIdAndBatchSOPIdAndCheckParameterId(
                                                        batch.getId(), batchSOP.getId(), checkParameter.getId());
                        Integer loop = maxLoop + 1;
                        BatchCheckResult result = batchCheckMapper.toEntity(checkParameter, requestResult.value(),
                                        batchCheckValidator.calculateResultStatus(checkParameter, requestResult.value(),
                                                        requestResult.isPassed()),
                                        loop);
                        results.add(result);
                }

                BatchCheck batchCheck = batchCheckMapper.toEntity(batch, batchSOP, results);
                results.forEach(result -> result.setBatchCheck(batchCheck));
                batchCheckRepository.save(batchCheck);

                batchAuditService.save(BatchAuditRequest.builder()
                                .entity(EntityType.BATCH_CHECK)
                                .module(ModuleType.BATCH)
                                .action(BatchAuditAction.CREATED)
                                .newData(Map.of(
                                                "batchNo", batch.getBatchNo(),
                                                "stepNo", batchSOP.getStepNo(),
                                                "resultCount", results.size()))
                                .build());
        }

        @Override
        public List<BatchCheckResponse> getById(Long batchId) {
                Batch batch = batchRepository.findByIdWithRelation(batchId)
                                .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
                BatchSOP batchSOP = batchSOPRepository
                                .findFirstByBatch_IdAndStatusOrderByStepNoDesc(batchId, BatchSOPStatus.IN_PROGRESS)
                                .orElseThrow(() -> new ResourceNotFoundException("Step not found."));
                return batchCheckResultRepository
                                .findByBatchCheck_Batch_BatchNoAndBatchCheck_BatchSOP_StepNoOrderByLoopAscBatchCheck_SampleDateTimeAscIdAsc(
                                                batch.getBatchNo(), batchSOP.getStepNo())
                                .stream()
                                .map(batchCheckMapper::toResponse)
                                .toList();
        }

}
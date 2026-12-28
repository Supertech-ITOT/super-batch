package com.supertech.superbatch.plant.tag.validation;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.plant.tag.dto.TagRequest;
import com.supertech.superbatch.plant.tag.repository.TagRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TagValidator {

    private final TagRepository tagRepository;

    public void validateDuplicateTagName(Long controlModuleId, String tagName, Long id) {

        boolean exists = id == null
                ? tagRepository.existsByControlModuleIdAndTagNameIgnoreCaseAndDeletedFalse(
                        controlModuleId, tagName)
                : tagRepository.existsByControlModuleIdAndTagNameIgnoreCaseAndDeletedFalseAndIdNot(
                        controlModuleId, tagName, id);

        if (exists) {
            throw new BadRequestException(
                    "Tag name already exists for this control module");
        }
    }

    public void validateDuplicateNodeId(Long opcUaServerConfigId, String nodeId, Long id) {
        if (opcUaServerConfigId == null || nodeId == null || nodeId.isBlank()) {
            return;
        }

        boolean exists = id == null
                ? tagRepository.existsByOpcUaServerConfigIdAndNodeIdAndDeletedFalse(
                        opcUaServerConfigId, nodeId)
                : tagRepository.existsByOpcUaServerConfigIdAndNodeIdAndDeletedFalseAndIdNot(
                        opcUaServerConfigId, nodeId, id);

        if (exists) {
            throw new BadRequestException(
                    "Node ID '" + nodeId + "' is already assigned to another active tag on this OPC UA server.");
        }
    }

    public void validateHistorization(TagRequest request) {
        if (!Boolean.TRUE.equals(request.isHistorized())) {
            return;
        }
        if (request.loggingMode() == null) {
            throw new BadRequestException("Logging mode is required when historization is enabled.");
        }
        if (request.loggingInterval() == null || request.loggingInterval() <= 0) {
            throw new BadRequestException("Logging interval must be greater than 0 when historization is enabled.");
        }
        if (request.deadbandValue() == null || request.deadbandValue() < 0) {
            throw new BadRequestException("Deadband value must be 0 or greater when historization is enabled.");
        }
        if (request.deadbandType() == null) {
            throw new BadRequestException("Deadband type is required when historization is enabled.");
        }
    }
}
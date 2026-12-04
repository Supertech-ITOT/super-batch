package com.supertech.superbatch.plant.tag.validation;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.common.exception.BadRequestException;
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
}
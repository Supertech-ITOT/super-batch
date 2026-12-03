package com.supertech.superbatch.plant.tag.validation;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.plant.tag.repository.TagRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TagValidator {

    private final TagRepository tagRepository;

    public void validateDuplicateTagName(String tagName, Long id) {
        boolean exists = id == null
                ? tagRepository.existsByTagNameIgnoreCaseAndDeletedFalse(tagName)
                : tagRepository.existsByTagNameIgnoreCaseAndDeletedFalseAndIdNot(tagName, id);

        if (exists) {
            throw new BadRequestException("Tag name already exists");
        }
    }
}
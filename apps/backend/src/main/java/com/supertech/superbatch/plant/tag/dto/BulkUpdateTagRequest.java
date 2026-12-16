package com.supertech.superbatch.plant.tag.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

public record BulkUpdateTagRequest(
        @NotEmpty List<Long> ids,

        @NotEmpty List<@Valid TagRequest> tag) {

}

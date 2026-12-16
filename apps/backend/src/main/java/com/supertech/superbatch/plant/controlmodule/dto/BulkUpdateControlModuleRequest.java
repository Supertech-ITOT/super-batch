package com.supertech.superbatch.plant.controlmodule.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

public record BulkUpdateControlModuleRequest(
        @NotEmpty List<Long> ids,

        @NotEmpty List<@Valid ControlModuleRequest> controlModules) {
}
package com.supertech.superbatch.manager.permission.dto;

import com.supertech.superbatch.manager.module.enums.ModuleType;

import jakarta.validation.constraints.NotNull;

public record PermissionCheckRequest(

        @NotNull(message = "User ID is required") Long userId,

        @NotNull(message = "Module is required") ModuleType module

) {
}
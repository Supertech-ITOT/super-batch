package com.supertech.superbatch.recipe.recipe.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Builder;

@Builder
public record SaveAsRecipeRequest(
        @NotBlank(message = "Recipe name is required") @Size(max = 100, message = "Recipe name cannot exceed 100 characters") String name,

        @NotBlank(message = "Description is required") @Size(max = 255, message = "Description cannot exceed 255 characters") String description) {
}
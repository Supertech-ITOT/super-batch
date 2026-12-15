package com.supertech.superbatch.recipe.recipe.dto;

import java.util.List;

import com.supertech.superbatch.recipe.recipe.enums.RecipeStatus;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Builder;

@Builder
public record UpdateRecipeRequest(
                @NotBlank(message = "Recipe name is required") @Size(max = 100, message = "Recipe name cannot exceed 100 characters") String name,

                @NotBlank(message = "Description is required") @Size(max = 255, message = "Description cannot exceed 255 characters") String description,

                @NotNull(message = "Batch size is required") @Positive(message = "Batch size must be greater than 0") Integer batchSize,

                @NotNull(message = "Material is required") Long materialId,

                @NotNull(message = "Unit is required") @Positive(message = "Unit ID must be greater than 0") Long unitId,

                @NotNull(message = "Status is required") RecipeStatus status,

                @Valid List<EquipmentMappingRequest> equipmentMappings) {

        @Builder
        public record EquipmentMappingRequest(

                        @NotNull @Positive Long recipeEquipmentId,

                        @NotNull @Positive Long executionEquipmentId

        ) {
        }

}

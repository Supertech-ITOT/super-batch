package com.supertech.superbatch.recipe.recipe_sop.dto;

import java.util.List;

import com.supertech.superbatch.plant.unit.enums.RecipeQuantityType;

public record RecipeSOPSummaryResponse(
        Integer batchSize,
        Integer totalSteps,
        Integer totalMaterials,
        Double totalDuration,
        RecipeQuantityType recipeQuantityType,
        List<RecipeSOPMaterialSummaryResponse> materials) {

}

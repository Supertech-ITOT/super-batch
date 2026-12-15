package com.supertech.superbatch.recipe.recipe.dto;

import lombok.Builder;

@Builder
public record RecipeEquipmentMappingResponse(
        Long equipmentId,
        String equipmentName,
        Long mappedEquipmentId,
        Boolean autoMapped) {

}

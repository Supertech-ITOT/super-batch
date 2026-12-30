package com.supertech.superbatch.scheduler.control_recipe_sop_material.mapper;

import java.util.Comparator;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.material.entity.Material;
import com.supertech.superbatch.recipe.recipe_sop_material.enitiy.RecipeSOPMaterial;
import com.supertech.superbatch.scheduler.control_recipe_sop.entity.ControlRecipeSOP;
import com.supertech.superbatch.scheduler.control_recipe_sop_material.dto.ControlRecipeSOPMaterialAudit;
import com.supertech.superbatch.scheduler.control_recipe_sop_material.dto.ControlRecipeSOPMaterialRequest;
import com.supertech.superbatch.scheduler.control_recipe_sop_material.dto.ControlRecipeSOPMaterialResponse;
import com.supertech.superbatch.scheduler.control_recipe_sop_material.entity.ControlRecipeSOPMaterial;

@Component
public class ControlRecipeSOPMaterialMapper {
    public ControlRecipeSOPMaterialResponse toResponse(ControlRecipeSOPMaterial controlRecipeSOPMaterial) {
        return ControlRecipeSOPMaterialResponse.builder()
                .id(controlRecipeSOPMaterial.getId())
                .materialId(controlRecipeSOPMaterial.getMaterial().getId())
                .materialName(controlRecipeSOPMaterial.getMaterial().getName())
                .stdQty(controlRecipeSOPMaterial.getStdQty())
                .build();
    }

    public List<ControlRecipeSOPMaterialResponse> toResponseList(
            Set<ControlRecipeSOPMaterial> controlRecipeSOPMaterials) {
        return controlRecipeSOPMaterials.stream()
                .map(this::toResponse)
                .sorted(Comparator.comparing(ControlRecipeSOPMaterialResponse::materialName,
                        Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                .toList();
    }

    public ControlRecipeSOPMaterial toEntity(ControlRecipeSOP controlRecipeSOP, Material material,
            ControlRecipeSOPMaterialRequest request) {
        return ControlRecipeSOPMaterial.builder()
                .controlRecipeSOP(controlRecipeSOP)
                .material(material)
                .stdQty(request.stdQty())
                .build();
    }

    public ControlRecipeSOPMaterial toEntity(ControlRecipeSOP controlRecipeSOP, RecipeSOPMaterial recipeSOPMaterial,
            double controlQty) {
        return ControlRecipeSOPMaterial.builder()
                .controlRecipeSOP(controlRecipeSOP)
                .material(recipeSOPMaterial.getMaterial())
                .stdQty(controlQty)
                .build();
    }

    public ControlRecipeSOPMaterialAudit copy(ControlRecipeSOPMaterial controlRecipeSOPMaterial) {
        return ControlRecipeSOPMaterialAudit.builder()
                .name(controlRecipeSOPMaterial.getMaterial().getName())
                .stdQty(controlRecipeSOPMaterial.getStdQty())
                .build();
    }

}

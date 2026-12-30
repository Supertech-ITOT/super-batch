package com.supertech.superbatch.recipe.recipe_sop_material.mapper;

import java.util.Comparator;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.material.entity.Material;
import com.supertech.superbatch.recipe.recipe_sop.entity.RecipeSOP;
import com.supertech.superbatch.recipe.recipe_sop_material.dto.RecipeSOPMaterialAudit;
import com.supertech.superbatch.recipe.recipe_sop_material.dto.RecipeSOPMaterialRequest;
import com.supertech.superbatch.recipe.recipe_sop_material.dto.RecipeSOPMaterialResponse;
import com.supertech.superbatch.recipe.recipe_sop_material.enitiy.RecipeSOPMaterial;

@Component
public class RecipeSOPMaterialMapper {

    public RecipeSOPMaterialResponse toResponse(RecipeSOPMaterial recipeSOPMaterial) {
        return RecipeSOPMaterialResponse.builder()
                .id(recipeSOPMaterial.getId())
                .materialId(recipeSOPMaterial.getMaterial().getId())
                .materialName(recipeSOPMaterial.getMaterial().getName())
                .stdQty(recipeSOPMaterial.getStdQty())
                .build();
    }

    public List<RecipeSOPMaterialResponse> toResponseList(Set<RecipeSOPMaterial> recipeSOPMaterials) {
        return recipeSOPMaterials.stream()
                .map(this::toResponse)
                .sorted(Comparator.comparing(RecipeSOPMaterialResponse::materialName,
                        Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                .toList();
    }

    public RecipeSOPMaterial toEntity(RecipeSOP recipeSOP, Material material, RecipeSOPMaterialRequest request) {
        return RecipeSOPMaterial.builder()
                .recipeSOP(recipeSOP)
                .material(material)
                .stdQty(request.stdQty())
                .build();
    }

    public RecipeSOPMaterialAudit copy(RecipeSOPMaterial recipeSOPMaterial) {
        return RecipeSOPMaterialAudit.builder()
                .name(recipeSOPMaterial.getMaterial().getName())
                .stdQty(recipeSOPMaterial.getStdQty())
                .build();
    }

    public RecipeSOPMaterial copyFor(RecipeSOPMaterial source, RecipeSOP newSOP) {
        return RecipeSOPMaterial.builder()
                .recipeSOP(newSOP)
                .material(source.getMaterial())
                .stdQty(source.getStdQty())
                .build();
    }
}

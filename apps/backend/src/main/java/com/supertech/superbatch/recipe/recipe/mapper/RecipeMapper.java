package com.supertech.superbatch.recipe.recipe.mapper;

import java.util.LinkedHashSet;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import com.supertech.superbatch.manager.user.entity.User;
import com.supertech.superbatch.plant.material.entity.Material;
import com.supertech.superbatch.plant.unit.entity.Unit;
import com.supertech.superbatch.recipe.recipe.dto.CreateRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.MaterialRecipeResponse;
import com.supertech.superbatch.recipe.recipe.dto.RecipeAudit;
import com.supertech.superbatch.recipe.recipe.dto.RecipeResponse;
import com.supertech.superbatch.recipe.recipe.dto.SaveAsRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.UnitRecipeResponse;
import com.supertech.superbatch.recipe.recipe.dto.UpdateRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.UserRecipeResponse;
import com.supertech.superbatch.recipe.recipe.entity.Recipe;
import com.supertech.superbatch.recipe.recipe.enums.RecipeStatus;
import com.supertech.superbatch.recipe.recipe_sop.entity.RecipeSOP;
import com.supertech.superbatch.recipe.recipe_sop.mapper.RecipeSOPMapper;

@Component
@RequiredArgsConstructor
public class RecipeMapper {
    private final RecipeSOPMapper recipeSOPMapper;

    public RecipeResponse toResponse(Recipe recipe) {
        return RecipeResponse.builder()
                .id(recipe.getId())
                .name(recipe.getName())
                .description(recipe.getDescription())
                .status(recipe.getStatus())
                .batchSize(recipe.getBatchSize())
                .materialRecipeResponse(toResponse(recipe.getMaterial()))
                .unitRecipeResponse(toResponse(recipe.getUnit()))
                .userRecipeResponse(toResponse(recipe.getCreatedBy()))
                .createdAt(recipe.getCreatedAt())
                .updatedAt(recipe.getUpdatedAt())
                .build();
    }

    public Recipe toEntity(CreateRecipeRequest request, Material material, User createdBy, Unit unit,
            RecipeStatus recipeStatus) {
        return Recipe.builder()
                .name(request.name())
                .description(request.description())
                .batchSize(request.batchSize())
                .material(material)
                .unit(unit)
                .createdBy(createdBy)
                .status(recipeStatus)
                .build();
    }

    public void updateEntity(Recipe recipe, UpdateRecipeRequest request, Material material) {
        recipe.setName(request.name());
        recipe.setDescription(request.description());
        recipe.setBatchSize(request.batchSize());
        recipe.setMaterial(material);
        recipe.setStatus(request.status());
    }

    private UserRecipeResponse toResponse(User users) {
        return UserRecipeResponse.builder()
                .id(users.getId())
                .name(users.getName())
                .email(users.getEmail())
                .role(users.getRole().getName())
                .build();
    }

    private MaterialRecipeResponse toResponse(Material material) {
        return MaterialRecipeResponse.builder()
                .id(material.getId())
                .name(material.getName())
                .code(material.getCode())
                .build();
    }

    private UnitRecipeResponse toResponse(Unit unit) {
        return UnitRecipeResponse.builder()
                .id(unit.getId())
                .name(unit.getName())
                .code(unit.getCode())
                .recipeQuantityType(unit.getRecipeQuantityType())
                .capacity(unit.getCapacity())
                .build();
    }

    public RecipeAudit copy(Recipe recipe) {
        return RecipeAudit.builder()
                .id(recipe.getId())
                .name(recipe.getName())
                .description(recipe.getDescription())
                .status(recipe.getStatus().name())
                .batchSize(recipe.getBatchSize())
                .material(recipe.getMaterial().getName())
                .unit(recipe.getUnit().getName())
                .createdBy(recipe.getCreatedBy().getName())
                .build();

    }

    public Recipe saveAs(Recipe recipe, SaveAsRecipeRequest request, User user) {
        Recipe newRecipe = Recipe.builder()
                .name(request.name())
                .description(request.description())
                .batchSize(recipe.getBatchSize())
                .material(recipe.getMaterial())
                .unit(recipe.getUnit())
                .createdBy(user)
                .status(RecipeStatus.UNRELEASED)
                .build();

        Set<RecipeSOP> copiedSops = recipe.getSops().stream()
                .map(sop -> recipeSOPMapper.copyFor(sop, newRecipe))
                .collect(Collectors.toCollection(LinkedHashSet::new));

        newRecipe.setSops(copiedSops);

        return newRecipe;
    }

}

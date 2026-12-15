package com.supertech.superbatch.recipe.recipe.service;

import java.util.List;

import com.supertech.superbatch.recipe.recipe.dto.CreateRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.RecipeEquipmentMappingResponse;
import com.supertech.superbatch.recipe.recipe.dto.RecipeResponse;
import com.supertech.superbatch.recipe.recipe.dto.SaveAsRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.UpdateRecipeRequest;
import com.supertech.superbatch.recipe.recipe.enums.RecipeStatus;

public interface RecipeService {
    void create(CreateRecipeRequest request, Long userId);

    void saveAs(Long id, SaveAsRecipeRequest request, Long userId);

    List<RecipeResponse> getAll();

    RecipeResponse getById(Long id);

    void update(Long id, UpdateRecipeRequest request);

    void delete(Long id, Long currentUserId);

    List<RecipeResponse> getAllByMaterialIdAndStatus(Long materialId, RecipeStatus status);

    void release(Long id);

    List<RecipeEquipmentMappingResponse> getRecipeEquipmentMapping(Long recipeId, Long unitId);

}

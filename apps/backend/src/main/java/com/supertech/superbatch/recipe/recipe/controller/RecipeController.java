package com.supertech.superbatch.recipe.recipe.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.supertech.superbatch.common.dto.ApiResponse;
import com.supertech.superbatch.common.security.UserContextService;
import com.supertech.superbatch.recipe.recipe.dto.CreateRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.RecipeEquipmentMappingResponse;
import com.supertech.superbatch.recipe.recipe.dto.RecipeResponse;
import com.supertech.superbatch.recipe.recipe.dto.SaveAsRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.UpdateRecipeRequest;
import com.supertech.superbatch.recipe.recipe.enums.RecipeStatus;
import com.supertech.superbatch.recipe.recipe.service.RecipeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/recipe")
@RequiredArgsConstructor
public class RecipeController {
        private final RecipeService recipeService;
        private final UserContextService userContextService;

        @PostMapping
        public ResponseEntity<ApiResponse<Void>> create(@Valid @RequestBody CreateRecipeRequest request) {
                Long userId = userContextService.getCurrentUserId();
                recipeService.create(request, userId);
                return ResponseEntity.ok(ApiResponse.success("Recipe created successfully", null));
        }

        @GetMapping
        public ResponseEntity<ApiResponse<List<RecipeResponse>>> getAll() {
                List<RecipeResponse> recipes = recipeService.getAll();
                return ResponseEntity.ok(ApiResponse.success("All recipe fetched successfully", recipes));
        }

        @GetMapping("/{id}")
        public ResponseEntity<ApiResponse<RecipeResponse>> getById(@PathVariable Long id) {
                RecipeResponse recipe = recipeService.getById(id);
                return ResponseEntity.ok(ApiResponse.success("Recipe fetched successfully", recipe));
        }

        @PutMapping("/{id}")
        public ResponseEntity<ApiResponse<Void>> update(@PathVariable Long id,
                        @Valid @RequestBody UpdateRecipeRequest request) {
                recipeService.update(id, request);
                return ResponseEntity.ok(ApiResponse.success("Recipe updated successfully", null));
        }

        @PostMapping("/{id}/save-as")
        public ResponseEntity<ApiResponse<Void>> saveAs(@PathVariable Long id,
                        @Valid @RequestBody SaveAsRecipeRequest request) {
                Long userId = userContextService.getCurrentUserId();
                recipeService.saveAs(id, request, userId);
                return ResponseEntity.ok(ApiResponse.success("Recipe save as successfully", null));
        }

        @DeleteMapping("/{id}")
        public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
                Long userId = userContextService.getCurrentUserId();
                recipeService.delete(id, userId);
                return ResponseEntity.ok(ApiResponse.success("Recipe deleted successfully", null));
        }

        @GetMapping("/material/{materialId}")
        public ResponseEntity<ApiResponse<List<RecipeResponse>>> getAllByMaterialIdAndStatus(
                        @PathVariable Long materialId, @RequestParam RecipeStatus status) {
                List<RecipeResponse> recipes = recipeService.getAllByMaterialIdAndStatus(materialId, status);
                return ResponseEntity.ok(ApiResponse.success("Recipes fetched successfully", recipes));
        }

        @PutMapping("/{id}/release")
        public ResponseEntity<ApiResponse<Void>> release(@PathVariable Long id) {
                recipeService.release(id);
                return ResponseEntity.ok(
                                ApiResponse.success("Recipe released successfully", null));
        }

        @GetMapping("/{recipeId}/equipment-mapping")
        public ResponseEntity<ApiResponse<List<RecipeEquipmentMappingResponse>>> getRecipeEquipmentMapping(
                        @PathVariable Long recipeId, @RequestParam Long unitId) {

                List<RecipeEquipmentMappingResponse> response = recipeService
                                .getRecipeEquipmentMapping(recipeId, unitId);
                return ResponseEntity.ok(ApiResponse.success("Equipment mapping fetched successfully.", response));
        }
}

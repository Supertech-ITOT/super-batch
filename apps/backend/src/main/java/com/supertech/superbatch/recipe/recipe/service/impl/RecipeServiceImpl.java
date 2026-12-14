package com.supertech.superbatch.recipe.recipe.service.impl;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.audit.dto.BatchAuditRequest;
import com.supertech.superbatch.audit.enums.BatchAuditAction;
import com.supertech.superbatch.audit.service.BatchAuditService;
import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.exception.ResourceNotFoundException;
import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.EntityType;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.manager.user.entity.User;
import com.supertech.superbatch.manager.user.repository.UserRepository;
import com.supertech.superbatch.plant.material.entity.Material;
import com.supertech.superbatch.plant.material.repository.MaterialRepository;
import com.supertech.superbatch.plant.unit.entity.Unit;
import com.supertech.superbatch.plant.unit.repository.UnitRepository;
import com.supertech.superbatch.recipe.recipe.dto.CreateRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.RecipeAudit;
import com.supertech.superbatch.recipe.recipe.dto.RecipeResponse;
import com.supertech.superbatch.recipe.recipe.dto.SaveAsRecipeRequest;
import com.supertech.superbatch.recipe.recipe.dto.UpdateRecipeRequest;
import com.supertech.superbatch.recipe.recipe.entity.Recipe;
import com.supertech.superbatch.recipe.recipe.enums.RecipeStatus;
import com.supertech.superbatch.recipe.recipe.mapper.RecipeMapper;
import com.supertech.superbatch.recipe.recipe.repository.RecipeRepository;
import com.supertech.superbatch.recipe.recipe.service.RecipeService;
import com.supertech.superbatch.recipe.recipe.validation.RecipeValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@RequiresLicense()
public class RecipeServiceImpl implements RecipeService {
        private final RecipeRepository recipeRepository;
        private final MaterialRepository materialRepository;
        private final UnitRepository unitRepository;
        private final RecipeMapper recipeMapper;
        private final UserRepository userRepository;
        private final BatchAuditService batchAuditService;
        private final RecipeValidator recipeValidator;

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void delete(Long id, Long currentUserId) {
                Recipe recipe = getRecipe(id);

                User deletedBy = userRepository.findByIdAndDeletedFalse(currentUserId)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

                recipe.setDeletedBy(deletedBy);
                recipe.setDeleted(true);
                recipe.setDeletedAt(LocalDateTime.now());
                recipeRepository.save(recipe);
                audit(BatchAuditAction.DELETED, recipeMapper.copy(recipe), null);

        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void create(CreateRecipeRequest request, Long userId) {
                recipeValidator.validateName(request.name(), null);
                Unit unit = getUnit(request.unitId());
                recipeValidator.validateSize(request.batchSize(), unit.getCapacity());
                Material material = getMaterial(request.materialId());
                User user = getUser(userId);
                Recipe recipe = recipeMapper.toEntity(request, material, user, unit, RecipeStatus.UNRELEASED);
                recipeRepository.save(recipe);
                audit(BatchAuditAction.CREATED, null, recipeMapper.copy(recipe));
        }

        @Override
        public List<RecipeResponse> getAll() {
                return recipeRepository.findAllWithRelations()
                                .stream()
                                .sorted(Comparator.comparing(Recipe::getCreatedAt).reversed())
                                .map(recipeMapper::toResponse)
                                .toList();
        }

        @Override
        public RecipeResponse getById(Long id) {
                Recipe recipe = recipeRepository.findByIdAndDeletedFalse(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Recipe not found."));
                return recipeMapper.toResponse(recipe);
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void update(Long id, UpdateRecipeRequest request) {
                Material material = getMaterial(request.materialId());
                Recipe recipe = getRecipe(id);
                recipeValidator.validateSize(request.batchSize(), recipe.getUnit().getCapacity());
                recipeValidator.validateName(request.name(), id);
                RecipeAudit oldData = recipeMapper.copy(recipe);
                recipeMapper.updateEntity(recipe, request, material);
                if (recipe.getStatus() == RecipeStatus.RELEASED) {
                        recipeValidator.validateRelease(recipe);
                }
                recipeRepository.save(recipe);
                audit(BatchAuditAction.UPDATED, oldData, recipeMapper.copy(recipe));
        }

        @Override
        public List<RecipeResponse> getAllByMaterialIdAndStatus(Long materialId, RecipeStatus status) {
                return recipeRepository.findAllByMaterialIdAndStatusAndDeletedFalse(materialId, status)
                                .stream()
                                .sorted(Comparator.comparing(Recipe::getCreatedAt).reversed())
                                .map(recipeMapper::toResponse)
                                .toList();
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void release(Long id) {
                Recipe recipe = getRecipe(id);
                if (recipe.getStatus() == RecipeStatus.RELEASED) {
                        throw new BadRequestException("Recipe is already released.");
                }
                RecipeAudit oldData = recipeMapper.copy(recipe);
                recipeValidator.validateRelease(recipe);
                recipe.setStatus(RecipeStatus.RELEASED);
                recipeRepository.save(recipe);
                RecipeAudit newData = recipeMapper.copy(recipe);
                audit(BatchAuditAction.RECIPE_RELEASED, oldData, newData);
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void saveAs(Long id, SaveAsRecipeRequest request, Long userId) {
                recipeValidator.validateName(request.name(), null);
                Recipe recipe = getRecipe(id);
                User user = getUser(userId);
                Recipe newRecipe = recipeMapper.saveAs(recipe, request, user);
                recipeRepository.save(newRecipe);
        }

        private Recipe getRecipe(Long id) {
                return recipeRepository.findByIdAndDeletedFalse(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Recipe not found."));
        }

        private Material getMaterial(Long id) {
                return materialRepository.findByIdAndDeletedFalse(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        }

        private Unit getUnit(Long id) {
                return unitRepository.findByIdAndDeletedFalse(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Unit not found"));
        }

        private User getUser(Long id) {
                return userRepository.findByIdAndDeletedFalse(id)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        }

        private void audit(BatchAuditAction action, RecipeAudit oldData, RecipeAudit newData) {
                batchAuditService.save(
                                BatchAuditRequest.builder()
                                                .entity(EntityType.RECIPE)
                                                .module(ModuleType.RECIPE)
                                                .action(action)
                                                .oldData(oldData)
                                                .newData(newData)
                                                .build());
        }
}

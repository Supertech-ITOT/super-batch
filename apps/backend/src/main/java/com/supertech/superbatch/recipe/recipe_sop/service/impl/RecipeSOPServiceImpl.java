package com.supertech.superbatch.recipe.recipe_sop.service.impl;

import com.supertech.superbatch.recipe.recipe_sop.validation.RecipeSOPValidator;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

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
import com.supertech.superbatch.recipe.recipe.entity.Recipe;
import com.supertech.superbatch.recipe.recipe.repository.RecipeRepository;
import com.supertech.superbatch.recipe.recipe_sop.dto.CreateRecipeSOPRequest;
import com.supertech.superbatch.recipe.recipe_sop.dto.RecipeSOPAudit;
import com.supertech.superbatch.recipe.recipe_sop.dto.RecipeSOPDependencies;
import com.supertech.superbatch.recipe.recipe_sop.dto.RecipeSOPMaterialSummaryResponse;
import com.supertech.superbatch.recipe.recipe_sop.dto.RecipeSOPResponse;
import com.supertech.superbatch.recipe.recipe_sop.dto.RecipeSOPSummaryResponse;
import com.supertech.superbatch.recipe.recipe_sop.dto.UpdateRecipeSOPRequest;
import com.supertech.superbatch.recipe.recipe_sop.entity.RecipeSOP;
import com.supertech.superbatch.recipe.recipe_sop.helper.RecipeSOPLookupService;
import com.supertech.superbatch.recipe.recipe_sop.loader.RecipeSOPDependencyLoader;
import com.supertech.superbatch.recipe.recipe_sop.mapper.RecipeSOPMapper;
import com.supertech.superbatch.recipe.recipe_sop.repository.RecipeSOPRepository;
import com.supertech.superbatch.recipe.recipe_sop.service.RecipeSOPService;
import com.supertech.superbatch.recipe.recipe_sop_material.enitiy.RecipeSOPMaterial;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@RequiresLicense()
public class RecipeSOPServiceImpl implements RecipeSOPService {
        private final RecipeSOPValidator recipeSOPValidator;
        private static final int STEP_OFFSET = 1_000_000;
        private final RecipeSOPRepository recipeSOPRepository;
        private final RecipeRepository recipeRepository;
        private final RecipeSOPMapper recipeSOPMapper;
        private final RecipeSOPDependencyLoader recipeSOPDependencyLoader;
        private final BatchAuditService batchAuditService;
        private final RecipeSOPLookupService recipeSOPLookupService;

        @Override
        public RecipeSOPResponse getById(Long id) {
                RecipeSOP recipeSOP = getRecipeSOP(id);
                return recipeSOPMapper.toResponse(recipeSOP, recipeSOP.getMaterials(), recipeSOP.getParameters());
        }

        @Override
        public List<RecipeSOPResponse> getAllByRecipeId(Long recipeId) {
                List<RecipeSOP> recipeSOPs = recipeSOPRepository.findWithRelationsByRecipeId(recipeId);
                return recipeSOPs.stream()
                                .sorted(Comparator.comparing(RecipeSOP::getStepNo))
                                .map(recipeSOP -> recipeSOPMapper.toResponse(recipeSOP, recipeSOP.getMaterials(),
                                                recipeSOP.getParameters()))
                                .toList();
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void create(CreateRecipeSOPRequest request) {
                List<RecipeSOP> steps = recipeSOPRepository.findAllByRecipeId(request.recipeId());
                Integer stepNo = steps.isEmpty() ? 1 : steps.size() + 1;
                Recipe recipe = getRecipe(request.recipeId());
                recipeSOPValidator.validateEditable(recipe);
                RecipeSOPDependencies deps = recipeSOPDependencyLoader.loadInsertDependencies(request, recipe, null);
                RecipeSOP recipeSOP = recipeSOPMapper.toEntity(
                                request,
                                stepNo,
                                recipe,
                                deps.action(),
                                deps.transition(),
                                deps.fromEquipment(),
                                deps.toEquipment(),
                                recipeSOPLookupService.getMaterialMap(request.materials()),
                                recipeSOPLookupService.getParameterMap(request.parameters()));
                recipeSOPRepository.save(recipeSOP);
                audit(BatchAuditAction.CREATED, null, recipeSOPMapper.copy(recipeSOP));

        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void update(UpdateRecipeSOPRequest request) {
                RecipeSOP recipeSOP = getRecipeSOP(request.id());
                Recipe recipe = getRecipe(request.recipeId());
                recipeSOPValidator.validateEditable(recipe);
                RecipeSOPDependencies deps = recipeSOPDependencyLoader.loadInsertDependencies(request, recipe,
                                recipeSOP.getId());
                RecipeSOPAudit oldData = recipeSOPMapper.copy(recipeSOP);
                // Remove existing children and Force orphanRemoval DELETE
                recipeSOP.getMaterials().clear();
                recipeSOP.getParameters().clear();
                recipeSOPRepository.flush();
                recipeSOPMapper.updateEntity(
                                request,
                                recipeSOP,
                                deps.action(),
                                deps.transition(),
                                deps.fromEquipment(),
                                deps.toEquipment(),
                                recipeSOPLookupService.getMaterialMap(request.materials()),
                                recipeSOPLookupService.getParameterMap(request.parameters()));
                recipeSOPRepository.save(recipeSOP);
                audit(BatchAuditAction.UPDATED, oldData, recipeSOPMapper.copy(recipeSOP));
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void delete(Long id) {
                RecipeSOP recipeSOP = getRecipeSOP(id);
                recipeSOPValidator.validateEditable(recipeSOP.getRecipe());
                Long recipeId = recipeSOP.getRecipe().getId();
                Integer stepNo = recipeSOP.getStepNo();
                audit(BatchAuditAction.DELETED, recipeSOPMapper.copy(recipeSOP), null);

                // Move all following steps out of the way
                recipeSOPRepository.shiftStepNumbersAfter(recipeId, stepNo, STEP_OFFSET);
                recipeSOPRepository.flush();

                // Delete the selected step
                recipeSOPRepository.delete(recipeSOP);
                recipeSOPRepository.flush();

                // Move following steps back and decrement them by 1
                recipeSOPRepository.shiftStepNumbersAfter(recipeId, stepNo + STEP_OFFSET, -STEP_OFFSET - 1);
                recipeSOPRepository.flush();
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void moveUp(Long recipeSOPId) {
                move(recipeSOPId, -1);
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void moveDown(Long recipeSOPId) {
                move(recipeSOPId, 1);
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void insertAbove(Long recipeSOPId, CreateRecipeSOPRequest request) {
                insert(recipeSOPId, request, true);
        }

        @Override
        @Transactional
        @RequiresPermission(ModuleType.RECIPE)
        public void insertBelow(Long recipeSOPId, CreateRecipeSOPRequest request) {
                insert(recipeSOPId, request, false);
        }

        @Override
        public RecipeSOPSummaryResponse getSummaryByRecipeId(Long recipeId) {
                Recipe recipe = getRecipe(recipeId);
                Integer batchSize = recipe.getBatchSize();
                List<RecipeSOP> recipeSOPs = recipeSOPRepository.findWithRelationsByRecipeId(recipe.getId());
                int totalSteps = recipeSOPs.size();
                double totalDuration = recipeSOPs.stream()
                                .map(RecipeSOP::getStdTime)
                                .filter(Objects::nonNull)
                                .mapToDouble(Double::doubleValue)
                                .sum();

                List<RecipeSOPMaterial> recipeSOPMaterials = recipeSOPs.stream()
                                .flatMap(recipeSOP -> recipeSOP.getMaterials().stream())
                                .toList();

                Map<Long, RecipeSOPMaterialSummaryResponse> materialMap = recipeSOPMaterials.stream()
                                .collect(Collectors.toMap(
                                                m -> m.getMaterial().getId(),
                                                m -> new RecipeSOPMaterialSummaryResponse(
                                                                m.getMaterial().getId(),
                                                                m.getMaterial().getName(),
                                                                m.getStdQty()),
                                                (existing, current) -> new RecipeSOPMaterialSummaryResponse(
                                                                existing.id(),
                                                                existing.name(),
                                                                existing.stdQty() + current.stdQty())));

                List<RecipeSOPMaterialSummaryResponse> materials = new ArrayList<>(materialMap.values());
                var quantityType = recipe.getUnit() != null && recipe.getUnit().getRecipeQuantityType() != null
                                ? recipe.getUnit().getRecipeQuantityType()
                                : com.supertech.superbatch.plant.unit.enums.RecipeQuantityType.KG;

                return new RecipeSOPSummaryResponse(batchSize, totalSteps, materials.size(),
                                totalDuration, quantityType, materials);

        }

        private void move(Long recipeSOPId, int direction) {
                RecipeSOP current = getRecipeSOP(recipeSOPId);
                recipeSOPValidator.validateEditable(current.getRecipe());
                if (direction < 0 && current.getStepNo() == 1) {
                        throw new BadRequestException("Step 1 cannot be moved up.");
                }

                RecipeSOP other = recipeSOPRepository.findByRecipeIdAndStepNo(
                                current.getRecipe().getId(),
                                current.getStepNo() + direction)
                                .orElseThrow(() -> new ResourceNotFoundException("Adjacent step not found."));

                int currentStep = current.getStepNo();
                int otherStep = other.getStepNo();

                // Temporarily remove both records from their unique keys
                current.setStepNo(-currentStep);
                other.setStepNo(-otherStep);
                recipeSOPRepository.flush();

                // Assign the swapped step numbers
                current.setStepNo(otherStep);
                other.setStepNo(currentStep);
                recipeSOPRepository.flush();
        }

        private void insert(Long recipeSOPId, CreateRecipeSOPRequest request, boolean above) {
                RecipeSOP current = getRecipeSOP(recipeSOPId);
                Recipe recipe = getRecipe(request.recipeId());
                recipeSOPValidator.validateEditable(recipe);
                RecipeSOPDependencies deps = recipeSOPDependencyLoader.loadInsertDependencies(request, recipe, null);

                Long recipeId = recipe.getId();
                int currentStep = current.getStepNo();
                int newStepNo = above ? currentStep : currentStep + 1;

                // Move affected steps far away
                recipeSOPRepository.shiftStepNumbersFrom(recipeId, newStepNo, STEP_OFFSET);
                recipeSOPRepository.flush();

                // Move them back, but +1 from their original position
                recipeSOPRepository.shiftStepNumbersFrom(recipeId, newStepNo + STEP_OFFSET, 1 - STEP_OFFSET);
                recipeSOPRepository.flush();

                RecipeSOP recipeSOP = recipeSOPMapper.toEntity(
                                request,
                                newStepNo,
                                current.getRecipe(),
                                deps.action(),
                                deps.transition(),
                                deps.fromEquipment(),
                                deps.toEquipment(),
                                recipeSOPLookupService.getMaterialMap(request.materials()),
                                recipeSOPLookupService.getParameterMap(request.parameters()));

                recipeSOPRepository.save(recipeSOP);
                audit(BatchAuditAction.CREATED, null, recipeSOPMapper.copy(recipeSOP));
        }

        private void audit(BatchAuditAction action, RecipeSOPAudit oldData, RecipeSOPAudit newData) {
                batchAuditService.save(
                                BatchAuditRequest.builder()
                                                .entity(EntityType.RECIPE_SOP)
                                                .module(ModuleType.RECIPE)
                                                .action(action)
                                                .oldData(oldData)
                                                .newData(newData)
                                                .build());
        }

        private Recipe getRecipe(Long id) {
                return recipeRepository.findByIdAndDeletedFalse(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Recipe not found."));
        }

        private RecipeSOP getRecipeSOP(Long id) {
                return recipeSOPRepository.findWithRelationsById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Step not found."));
        }
}

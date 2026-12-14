package com.supertech.superbatch.recipe.recipe.validation;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.exception.DuplicateResourceException;
import com.supertech.superbatch.plant.action.enums.ActionType;
import com.supertech.superbatch.plant.transition.enums.TransitionType;
import com.supertech.superbatch.plant.unit.enums.RecipeQuantityType;
import com.supertech.superbatch.recipe.recipe.entity.Recipe;
import com.supertech.superbatch.recipe.recipe.repository.RecipeRepository;
import com.supertech.superbatch.recipe.recipe_sop.entity.RecipeSOP;
import com.supertech.superbatch.recipe.recipe_sop.repository.RecipeSOPRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RecipeValidator {
    private final RecipeSOPRepository recipeSOPRepository;
    private static final double QUANTITY_TOLERANCE = 0.01;
    private final RecipeRepository recipeRepository;

    public void validateRelease(Recipe recipe) {

        // Last Step
        List<RecipeSOP> sops = recipeSOPRepository.findWithRelationsByRecipeId(recipe.getId());

        if (sops == null || sops.isEmpty()) {
            throw new BadRequestException("Recipe must contain at least one step.");
        }

        RecipeSOP lastStep = sops.stream()
                .max(Comparator.comparing(RecipeSOP::getStepNo))
                .orElseThrow(() -> new BadRequestException("step not found."));

        if (!lastStep.getTransition().getName()
                .equals(TransitionType.RELEASE_EQUIPMENT.getDisplayName())) {
            throw new BadRequestException("The last step must have Release Equipment transition.");
        }

        if (!lastStep.getAction().getName().equals(ActionType.OPERATOR_ACTION.getDisplayName())) {
            throw new BadRequestException("The last step must have Operator Action.");
        }

        // Material Check

        Double totalMaterialValue = recipeSOPRepository.getTotalMaterialQtyByRecipeId(recipe.getId());

        RecipeQuantityType quantityType = recipe.getUnit().getRecipeQuantityType();

        if (quantityType == RecipeQuantityType.KG) {

            double batchSize = recipe.getBatchSize();

            if (Math.abs(totalMaterialValue - batchSize) > QUANTITY_TOLERANCE) {
                throw new BadRequestException(String.format(
                        "Total material quantity (%.2f kg) must equal recipe batch size (%d kg).",
                        totalMaterialValue,
                        recipe.getBatchSize()));
            }

        } else if (quantityType == RecipeQuantityType.PERCENTAGE) {

            if (Math.abs(totalMaterialValue - 100.0) > QUANTITY_TOLERANCE) {
                throw new BadRequestException(String.format(
                        "Total material percentage (%.2f%%) must equal 100%%.",
                        totalMaterialValue));
            }
        }

    }

    public void validateName(String name, Long id) {

        boolean exists = id == null
                ? recipeRepository.existsByNameIgnoreCaseAndDeletedFalse(name)
                : recipeRepository.existsByNameIgnoreCaseAndDeletedFalseAndIdNot(name, id);

        if (exists) {
            throw new DuplicateResourceException("Recipe already exists.");
        }
    }

    public void validateSize(Integer size, Integer capacity) {
        if (size > capacity) {
            throw new BadRequestException("Batch size must be below unit capacity.");
        }
    }
}

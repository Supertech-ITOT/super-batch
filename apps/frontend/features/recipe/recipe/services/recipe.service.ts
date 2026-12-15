import api from "@/common/lib/axios"
import { ApiResponse } from "@/common/types/api.types"
import { CreateRecipeRequest, RecipeEquipmentMappingResponse, RecipeResponse, RecipeStatus, SaveAsRecipeRequest, UpdateRecipeRequest } from "../types/recipe.types"

export const getAllRecipes = async () => {
    const res = await api.get<ApiResponse<RecipeResponse[]>>("/recipe");
    return res.data;
}

export const getRecipeById = async (id: number) => {
    const res = await api.get<ApiResponse<RecipeResponse>>(`/recipe/${id}`);
    return res.data;
}

export const createRecipe = async (data: CreateRecipeRequest) => {
    const res = await api.post<ApiResponse<RecipeResponse>>("/recipe", data);
    return res.data;
}

export const updateRecipe = async ({ id, data }: { id: number, data: UpdateRecipeRequest }) => {
    const res = await api.put<ApiResponse<void>>(`/recipe/${id}`, data);
    return res.data;
}
export const saveAsRecipe = async ({ id, data }: { id: number, data: SaveAsRecipeRequest }) => {
    const res = await api.post<ApiResponse<void>>(`/recipe/${id}/save-as`, data);
    return res.data;
}

export const deleteRecipe = async (id: number) => {
    const res = await api.delete<ApiResponse<void>>(`/recipe/${id}`);
    return res.data;
}

export const getRecipesByMaterialAndStatus = async (materialId: number, status: RecipeStatus) => {
    const res = await api.get<ApiResponse<RecipeResponse[]>>(`/recipe/material/${materialId}`, { params: { status }, });
    return res.data;
};

export const releaseRecipe = async (id: number) => {
    const res = await api.put<ApiResponse<void>>(`/recipe/${id}/release`);
    return res.data;
};

export const getRecipeEquipmentMapping = async (recipeId: number, unitId: number) => {
    const res = await api.get<ApiResponse<RecipeEquipmentMappingResponse[]>>(`/recipe/${recipeId}/equipment-mapping`, { params: { unitId, }, });
    return res.data;
}
import { Controller, FieldErrors, useForm } from "react-hook-form";
import { useGetRecipeById, useRecipeEquipmentMapping, useUpdateRecipe } from "../hooks/use-recipe";
import { recipeDefaultValues, RecipeSchemaLimit, updateRecipeSchema, UpdateRecipeSchema } from "../schemas/recipe-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { showApiError } from "@/common/lib/show-api-error";
import { BookOpenText, Boxes, CircleDot, Feather, PackageCheck, Scale } from "lucide-react";
import { useGetMaterials } from "@/features/plant/material/hooks/use-materials";
import { useGetRecipeStatusTypes } from "@/features/common/hooks/useMetadata";
import { MaterialType } from "@/features/plant/material/types/material.types";
import SearchableSelect from "@/common/components/form/searchable-select";
import { NumberInput } from "@/common/components/form/number-input";
import { TextAreaInput } from "@/common/components/form/text-area-input";
import { TextInput } from "@/common/components/form/text-input";
import FormDialog from "@/common/components/form/form-dialog";
import { showFormError } from "@/common/lib/show-form-error";
import { useGetUnits } from "@/features/plant/unit/hooks/use-units";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/common/components/ui/tabs";
import RecipeEquipmentMapping from "./recipe-equipment-mapping";
import { RecipeEquipmentMappingResponse } from "../types/recipe.types";
import { useGetEquipmentsByUnitId } from "@/features/plant/equipment/hooks/use-equipment";

type Tab = "details" | "mapping";
type Props = { open: boolean; onClose: () => void; recipeId: number };
export default function UpdateRecipeDialog({ open, onClose, recipeId }: Props) {
  const [tab, setTab] = useState<Tab>("details");
  const { data: recipe, isLoading: recipeIsLoading } = useGetRecipeById(recipeId);
  const [equipmentMappings, setEquipmentMappings] = useState<RecipeEquipmentMappingResponse[]>([]);
  const { mutateAsync: updateRecipeMutation, isPending: isUpdating } = useUpdateRecipe();
  const { data: materials, isLoading: isLoadingMaterials } = useGetMaterials();
  const { data: recipeStatus, isLoading: isLoadingRecipeStatus } = useGetRecipeStatusTypes();
  const { data: units, isLoading: isLoadingUnits } = useGetUnits();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { isSubmitting, isDirty },
  } = useForm<UpdateRecipeSchema>({
    resolver: zodResolver(updateRecipeSchema),
    defaultValues: recipeDefaultValues,
  });
  const loading = isSubmitting || isUpdating || isLoadingMaterials || isLoadingRecipeStatus || recipeIsLoading || isLoadingUnits;

  const selectedUnitId = watch("unitId");
  const isMapping = !!recipe && !!selectedUnitId && recipe.unitRecipeResponse.id !== selectedUnitId;
  const { data: equipmentOpt, isLoading: isLoadingEquipmentOpt } = useGetEquipmentsByUnitId(selectedUnitId);
  const { data: mapping, isLoading: isLoadingMapping } = useRecipeEquipmentMapping(recipe?.id, selectedUnitId);
  useEffect(() => {
    if (!mapping) return;
    setEquipmentMappings(mapping);
  }, [mapping]);

  useEffect(() => {
    if (loading || !recipe) return;
    reset({
      ...recipeDefaultValues,
      name: recipe.name,
      description: recipe.description,
      batchSize: recipe.batchSize,
      materialId: recipe.materialRecipeResponse.id,
      status: recipe.status,
      unitId: recipe.unitRecipeResponse.id,
    });
  }, [recipe, reset]);

  const selectedUnitMaxRange = recipe?.unitRecipeResponse?.capacity ?? 0;
  const onSubmit = async (formData: UpdateRecipeSchema) => {
    if (!selectedUnitMaxRange) return;
    if (formData.batchSize > selectedUnitMaxRange) {
      toast.error(`Batch size must be under unit capacity - ${selectedUnitMaxRange}kg`);
      return;
    }
    if (isMapping && equipmentMappings.length === 0) {
      toast.error("Please map all equipments.");
      return;
    }

    if (isMapping && equipmentMappings.some((m) => m.mappedEquipmentId == null)) {
      toast.error("Please map all equipments.");
      return;
    }

    const payload = {
      ...formData,
      equipmentMappings: isMapping
        ? equipmentMappings.map((m) => ({
            recipeEquipmentId: m.equipmentId,
            executionEquipmentId: m.mappedEquipmentId!,
          }))
        : [],
    };
    try {
      const res = await updateRecipeMutation({ id: recipeId, data: payload });
      toast.success(res.message ?? "Recipe updated successfully.");
      handleClose();
    } catch (error) {
      showApiError(error);
    }
  };
  const handleClose = () => {
    reset(recipeDefaultValues);
    onClose();
  };
  const onInvalid = (errors: FieldErrors<UpdateRecipeSchema>) => {
    toast.error(showFormError(errors));
  };
  return (
    <FormDialog
      open={open}
      loading={loading}
      onClose={handleClose}
      title="Update Recipe"
      description="Update a new recipe."
      submitDisabled={!isDirty}
      submitLabel="Update"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      icon={BookOpenText}
    >
      <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)} className="space-y-2">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="details">Batch Details</TabsTrigger>
          <TabsTrigger value="mapping" disabled={!isMapping}>
            Equipment Mapping
          </TabsTrigger>
        </TabsList>
        <TabsContent className="space-y-2" value="details">
          <TextInput
            label="Name"
            icon={BookOpenText}
            counter
            maxCharacters={RecipeSchemaLimit.name.max}
            placeholder="Recipe Name"
            maxLength={RecipeSchemaLimit.name.max}
            disabled={loading}
            value={watch("name")}
            {...register("name")}
          />
          <TextAreaInput
            label="Description"
            icon={Feather}
            counter
            maxCharacters={RecipeSchemaLimit.description.max}
            placeholder="Brief Recipe Overview"
            maxLength={RecipeSchemaLimit.description.max}
            disabled={loading}
            value={watch("description")}
            {...register("description")}
          />
          <div className="grid grid-cols-2 gap-2">
            <Controller
              control={control}
              name="unitId"
              render={({ field }) => (
                <SearchableSelect
                  label="Unit"
                  value={field.value}
                  icon={Boxes}
                  onChange={field.onChange}
                  options={
                    units?.map((a) => ({
                      value: a.id,
                      label: a.name,
                    })) ?? []
                  }
                  placeholder="Select Unit"
                  searchPlaceholder="Search Units..."
                  disabled={loading}
                />
              )}
            />
            <NumberInput
              label="Batch Size"
              icon={Scale}
              suffix="KG"
              placeholder={selectedUnitMaxRange ? `0 - ${selectedUnitMaxRange}` : "0"}
              disabled={loading}
              value={watch("batchSize")}
              {...register("batchSize", {
                valueAsNumber: true,
              })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Controller
              control={control}
              name="materialId"
              render={({ field }) => (
                <SearchableSelect
                  label="Product"
                  value={field.value}
                  icon={PackageCheck}
                  onChange={field.onChange}
                  options={
                    materials
                      ?.filter((f) => f.materialType === MaterialType.FINISHED_PRODUCT)
                      .map((a) => ({
                        value: a.id,
                        label: a.name,
                      })) ?? []
                  }
                  placeholder="Select Product"
                  searchPlaceholder="Search Products..."
                  disabled={loading}
                />
              )}
            />
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <SearchableSelect
                  label="Status"
                  value={field.value}
                  icon={CircleDot}
                  onChange={field.onChange}
                  options={
                    recipeStatus?.map((a) => ({
                      value: a.value,
                      label: a.label,
                    })) ?? []
                  }
                  placeholder="Select Status"
                  searchPlaceholder="Search Status..."
                  disabled={loading}
                />
              )}
            />
          </div>
        </TabsContent>
        <TabsContent value="mapping" className="p-4 border rounded-lg ">
          <div className="h-64 overflow-y-auto scrollbar-none flex justify-center">
            {isMapping && (
              <RecipeEquipmentMapping
                value={equipmentMappings}
                onChange={setEquipmentMappings}
                executionEquipments={
                  equipmentOpt?.map((e) => ({
                    value: e.id,
                    label: e.name,
                  })) ?? []
                }
                loading={isLoadingMapping || isLoadingEquipmentOpt}
              />
            )}
            {!isMapping && (
              <p className="text-muted-foreground text-center">No mapping required, as proccessing unit is same as recipe default unit.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </FormDialog>
  );
}

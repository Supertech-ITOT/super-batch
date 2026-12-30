"use client";

import { useEffect, useMemo } from "react";
import { FieldErrors, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GitBranch, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/common/components/ui/card";
import { SopStepFormFields } from "@/features/common/components/sop-step-form-fields";
import { useGetActions } from "@/features/plant/action/hooks/use-actions";
import { useGetMaterials } from "@/features/plant/material/hooks/use-materials";
import { MaterialType } from "@/features/plant/material/types/material.types";
import { useGetMessages } from "@/features/plant/message/hooks/use-messages";
import { useGetParameters } from "@/features/plant/parameter/hooks/use-parameters";
import { useGetTransitions } from "@/features/plant/transition/hooks/use-transitions";
import { TransitionType } from "@/features/plant/transition/types/transition.types";
import { useGetEquipmentsByUnitId } from "@/features/plant/equipment/hooks/use-equipment";
import { RecipeQuantityType } from "@/features/plant/unit/types/unit.types";
import { durationToMinutes, minutesToDuration } from "@/common/utils/duration.util";
import { showApiError } from "@/common/lib/show-api-error";
import { showFormError } from "@/common/lib/show-form-error";
import {
  controlRecipeSopDefaultValues,
  controlRecipeSOPSchema,
  ControlRecipeSOPSchema,
  ControlRecipeSOPSchemaLimit,
} from "../schemas/control-recipe-sop-schema";
import {
  useCreateControlRecipeSOP,
  useGetControlRecipeSOPById,
  useInsertAboveControlRecipeSOP,
  useInsertBelowControlRecipeSOP,
  useUpdateControlRecipeSOP,
} from "../hooks/use-control-recipe-sop";
import { controlRecipeSOPActionType } from "../types/control_recipe-sop-types";

type ControlRecipeSOPDialogProp = {
  controlRecipeSOPId?: number;
  controlRecipeId: number;
  stepNo?: number;
  action: controlRecipeSOPActionType;
  unitId: number;
  recipeQuantityType: RecipeQuantityType;
  onSuccess?: () => void;
};

export default function ControlRecipeSOPDialog({
  controlRecipeSOPId,
  controlRecipeId,
  action = "create",
  stepNo,
  unitId,
  recipeQuantityType,
  onSuccess,
}: ControlRecipeSOPDialogProp) {
  const isEdit = action === "edit";
  const { data: transitions, isLoading: transitionsIsLoading } = useGetTransitions();
  const { data: actions, isLoading: actionsIsLoading } = useGetActions();
  const { data: messages, isLoading: messagesIsLoading } = useGetMessages();
  const { data: materials, isLoading: materialsIsLoading } = useGetMaterials();
  const { data: parameters, isLoading: parametersIsLoading, isError: parametersIsError } = useGetParameters();
  const { data: equipments, isLoading: equipmentsIsLoading, isError: equipmentsIsError } = useGetEquipmentsByUnitId(unitId);
  const {
    data: controlRecipeSOP,
    isLoading: controlRecipeSOPIsLoading,
    isFetching: controlRecipeSOPIsFetching,
    isError: controlRecipeSOPIsError,
  } = useGetControlRecipeSOPById(isEdit ? controlRecipeSOPId : undefined);

  const { mutateAsync: create, isPending: createIsPending } = useCreateControlRecipeSOP();
  const { mutateAsync: insertBelow, isPending: insertBelowIsPending } = useInsertBelowControlRecipeSOP();
  const { mutateAsync: insertAbove, isPending: insertAboveIsPending } = useInsertAboveControlRecipeSOP();
  const { mutateAsync: update, isPending: updateIsPending } = useUpdateControlRecipeSOP();

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { isSubmitting, isDirty },
  } = useForm<ControlRecipeSOPSchema>({
    resolver: zodResolver(controlRecipeSOPSchema),
    defaultValues: controlRecipeSopDefaultValues,
  });

  const hasLoadError = parametersIsError || equipmentsIsError || (isEdit && controlRecipeSOPIsError);
  const loading =
    isSubmitting ||
    transitionsIsLoading ||
    actionsIsLoading ||
    messagesIsLoading ||
    materialsIsLoading ||
    parametersIsLoading ||
    equipmentsIsLoading ||
    createIsPending ||
    insertBelowIsPending ||
    insertAboveIsPending ||
    updateIsPending ||
    controlRecipeSOPIsLoading ||
    (isEdit && controlRecipeSOPIsFetching);

  useEffect(() => {
    if (isEdit) {
      if (!controlRecipeSOP || controlRecipeSOPIsFetching) return;
      reset({
        actionId: controlRecipeSOP.actionId,
        materials: controlRecipeSOP.materials ?? [],
        message: controlRecipeSOP.message ?? "",
        parameters: controlRecipeSOP.parameters ?? [],
        stdTime: minutesToDuration(controlRecipeSOP.stdTime ?? 0),
        transitionId: controlRecipeSOP.transitionId,
        fromEquipmentId: controlRecipeSOP.fromEquipment?.id,
        toEquipmentId: controlRecipeSOP.toEquipment?.id,
      });
      return;
    }

    if (parameters && parameters.length > 0) {
      reset({
        ...controlRecipeSopDefaultValues,
        parameters: parameters.map((p) => ({ parameterId: p.id, stdValue: 0 })),
      });
    }
  }, [action, controlRecipeSOP, controlRecipeSOPIsFetching, parameters, reset, isEdit]);

  const messageOptions = useMemo(() => messages?.map((m) => ({ id: m.id, label: m.name })) ?? [], [messages]);
  const transitionOptions = useMemo(() => transitions?.map((a) => ({ value: a.id, label: a.name })) ?? [], [transitions]);
  const actionOptions = useMemo(() => actions?.map((a) => ({ value: a.id, label: a.name })) ?? [], [actions]);
  const equipmentOptions = useMemo(() => equipments?.map((a) => ({ value: a.id, label: a.name })) ?? [], [equipments]);
  const materialOptions = useMemo(
    () =>
      materials
        ?.filter((f) => f.materialType === MaterialType.RAW_MATERIAL)
        .map((m) => ({
          id: m.id,
          name: m.name,
          uom: recipeQuantityType === RecipeQuantityType.PERCENTAGE ? "%" : "KG",
        })) ?? [],
    [materials, recipeQuantityType],
  );
  const parameterOptions = useMemo(
    () => parameters?.map((p) => ({ id: p.id, name: p.name, uom: p.uom.symbol })) ?? [],
    [parameters],
  );

  const selectedTransitionId = watch("transitionId");
  const selectedTransition = transitions?.find((t) => t.id === selectedTransitionId);
  const autoMaterialStep = selectedTransition?.name === TransitionType.AUTO_MATERIAL_CHARGE;
  const manualMaterialStep = selectedTransition?.name === TransitionType.MANUAL_MATERIAL_CHARGE;
  const transferStep = selectedTransition?.name === TransitionType.TRANSFER;
  const parentEq = equipments?.find((e) => e.creatorUnitId === unitId);

  useEffect(() => {
    if (isEdit || !selectedTransition || !parentEq) return;
    if (transferStep) {
      setValue("fromEquipmentId", parentEq.id);
      setValue("toEquipmentId", 0);
    } else {
      setValue("fromEquipmentId", null);
      setValue("toEquipmentId", parentEq.id);
    }
  }, [isEdit, selectedTransition, parentEq, transferStep, setValue]);

  const handleClear = () => {
    reset({
      ...controlRecipeSopDefaultValues,
      parameters: (parameters ?? []).map((p) => ({ parameterId: p.id, stdValue: 0 })),
    });
  };

  const onSubmit = async (formData: ControlRecipeSOPSchema) => {
    const parameterValues = (parameters ?? []).map((p) => {
      const existing = formData.parameters?.find((item) => item.parameterId === p.id);
      return { parameterId: p.id, stdValue: existing?.stdValue ?? 0 };
    });

    const payload = {
      ...formData,
      controlRecipeId,
      stdTime: durationToMinutes(formData.stdTime),
      parameters: parameterValues,
    };

    try {
      let res;
      switch (action) {
        case "create":
          res = await create(payload);
          break;
        case "insert-below":
          if (!controlRecipeSOPId) return;
          res = await insertBelow({ id: controlRecipeSOPId, data: payload });
          break;
        case "insert-above":
          if (!controlRecipeSOPId) return;
          res = await insertAbove({ id: controlRecipeSOPId, data: payload });
          break;
        case "edit":
          if (!controlRecipeSOPId) return;
          res = await update({ ...payload, id: controlRecipeSOPId, materials: formData.materials ?? [] });
          break;
      }
      toast.success(res?.message ?? "Step saved.");
      handleClear();
      onSuccess?.();
    } catch (err) {
      showApiError(err);
    }
  };

  const onInvalid = (errors: FieldErrors<ControlRecipeSOPSchema>) => {
    toast.error(showFormError(errors));
  };

  if (loading) {
    return (
      <div className="flex h-full w-full min-h-0 flex-1 items-center justify-center rounded-none">
        <Loader2 className="size-7 animate-spin text-primary" />
      </div>
    );
  }

  if (hasLoadError) {
    return (
      <div className="flex h-full w-full min-h-0 flex-1 items-center justify-center p-6 text-center text-sm text-destructive">
        Failed to load step data. Please try again.
      </div>
    );
  }

  return (
    <Card className="h-full rounded-none flex flex-col py-0! m-0! gap-2! min-h-0">
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex h-full flex-col min-h-0">
        <CardHeader className="relative overflow-hidden border-b bg-muted/40 py-4!">
          <GitBranch className="absolute -top-4 -right-4 size-28 text-primary/10" />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex gap-2">
              <div className="flex shrink-0 h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <GitBranch className="size-6 text-primary" />
              </div>
              <div>
                <CardTitle>{isEdit ? "Edit Step" : "Create Step"}</CardTitle>
                <CardDescription>{isEdit ? "Update the step information." : "Create a new process step."}</CardDescription>
              </div>
            </div>
            <h1 className="text-primary text-4xl font-bold">{stepNo ?? 0}</h1>
          </div>
        </CardHeader>

        <CardContent className="min-h-0 h-full flex-1 overflow-y-auto scrollbar-none p-4 space-y-2">
          <SopStepFormFields
            control={control}
            stepNo={stepNo}
            loading={loading}
            messageMaxLength={ControlRecipeSOPSchemaLimit.message.max}
            autoMaterialStep={autoMaterialStep}
            manualMaterialStep={manualMaterialStep}
            transferStep={transferStep}
            messageOptions={messageOptions}
            transitionOptions={transitionOptions}
            actionOptions={actionOptions}
            equipmentOptions={equipmentOptions}
            materialOptions={materialOptions}
            parameterOptions={parameterOptions}
          />
        </CardContent>

        <CardFooter className="sticky bottom-0 border-t bg-card justify-end gap-2 p-4!">
          <Button type="button" variant="outline" className="min-w-22" onClick={handleClear}>
            Clear
          </Button>
          <Button type="submit" className="min-w-32 text-white" disabled={loading || !isDirty}>
            {isEdit ? "Update" : "Add"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

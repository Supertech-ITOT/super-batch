"use client";

import { Controller, FieldErrors, useForm } from "react-hook-form";
import { useGetMaterials } from "../../material/hooks/use-materials";
import { useGetCheckParameterById, useUpdateCheckParameter } from "../hooks/use-qualityCheck";
import {
  checkParameterDefaultValues,
  CheckParameterFormValues,
  checkParameterSchema,
  CheckParameterSchemaLimit,
} from "../schemas/checkParameter.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { MaterialType } from "../../material/types/material.types";
import { showApiError } from "@/common/lib/show-api-error";
import { CheckParameterType } from "../types/checkParameter.types";
import { toast } from "sonner";
import { showFormError } from "@/common/lib/show-form-error";
import FormDialog from "@/common/components/form/form-dialog";
import { ClipboardCheck, Package, Ruler, Settings2 } from "lucide-react";
import { TextInput } from "@/common/components/form/text-input";
import SearchableSelect from "@/common/components/form/searchable-select";
import QualitativeOptions from "./qualitative-options";
import { Label } from "@/common/components/ui/label";
import { Switch } from "@/common/components/ui/switch";

type Props = {
  open: boolean;
  onClose: () => void;
  checkParameterId: number | null;
};

export default function UpdateCheckParameterDialog({ open, onClose, checkParameterId }: Props) {
  const { mutateAsync: updateParameter, isPending: isUpdating } = useUpdateCheckParameter();

  const { data: parameter, isLoading: parameterIsLoading } = useGetCheckParameterById(checkParameterId ?? undefined);

  const { data: materials, isLoading: materialsIsLoading } = useGetMaterials();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { isSubmitting, isDirty },
  } = useForm<CheckParameterFormValues>({
    resolver: zodResolver(checkParameterSchema),
    defaultValues: checkParameterDefaultValues,
  });

  const parameterType = watch("type");

  const allowedOptions = watch("allowedOptions") ?? [];
  const notAllowedOptions = watch("notAllowedOptions") ?? [];
  const isMinMax = watch("isMinMax");

  const finishedProducts = materials?.filter((material) => material.materialType === MaterialType.FINISHED_PRODUCT) ?? [];

  const loading = parameterIsLoading || materialsIsLoading || isUpdating || isSubmitting;

  useEffect(() => {
    if (!open || !parameter) {
      return;
    }

    const allowed = parameter.options?.filter((option) => option.isAllowed).map((option) => option.value) ?? [];
    const notAllowed = parameter.options?.filter((option) => !option.isAllowed).map((option) => option.value) ?? [];

    reset({
      name: parameter.name,
      materialIds: parameter.product?.map((material) => material.id) ?? [],
      type: parameter.type,
      min: parameter.min ?? undefined,
      max: parameter.max ?? undefined,
      allowedOptions: allowed,
      notAllowedOptions: notAllowed,
      isMinMax: parameter.isMinMax,
    });
  }, [parameter, open, reset]);

  const onSubmit = async (formData: CheckParameterFormValues) => {
    if (!checkParameterId) {
      return;
    }

    try {
      const res = await updateParameter({
        id: checkParameterId,
        data: {
          name: formData.name,
          materialIds: formData.materialIds,
          type: formData.type,
          min: formData.type === CheckParameterType.QUANTITATIVE ? formData.min : undefined,
          max: formData.type === CheckParameterType.QUANTITATIVE ? formData.max : undefined,
          allowedOptions: formData.type === CheckParameterType.QUALITATIVE ? formData.allowedOptions : undefined,
          notAllowedOptions: formData.type === CheckParameterType.QUALITATIVE ? formData.notAllowedOptions : undefined,
          isMinMax: formData.isMinMax,
        },
      });

      toast.success(res.message ?? "Quality check parameter updated successfully");

      handleClose();
    } catch (error) {
      showApiError(error);
    }
  };

  const handleClose = () => {
    reset(checkParameterDefaultValues);
    onClose();
  };

  const onInvalid = (errors: FieldErrors<CheckParameterFormValues>) => {
    toast.error(showFormError(errors));
  };

  return (
    <FormDialog
      open={open}
      loading={loading}
      onClose={handleClose}
      title="Update Quality Check Parameter"
      description="Update the quality check parameter."
      submitDisabled={!isDirty}
      submitLabel="Update"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      icon={ClipboardCheck}
    >
      <div className="space-y-2">
        {/* Parameter Name */}

        <TextInput
          label="Parameter Name"
          icon={Settings2}
          counter
          maxCharacters={CheckParameterSchemaLimit.name.max}
          placeholder="Enter Parameter name"
          maxLength={CheckParameterSchemaLimit.name.max}
          disabled={loading}
          value={watch("name")}
          {...register("name")}
        />

        {/* Finished Product */}

        <Controller
          control={control}
          name="materialIds"
          render={({ field }) => (
            <SearchableSelect<number>
              label="Finished Products"
              value={field.value}
              icon={Package}
              multiSelect
              onChange={(value) => {
                field.onChange(Array.isArray(value) ? value : []);
              }}
              options={finishedProducts.map((material) => ({
                value: material.id,
                label: material.name,
              }))}
              placeholder={materialsIsLoading ? "Loading products..." : "Select Finished Products"}
              searchPlaceholder="Search Finished Products..."
              disabled={loading}
            />
          )}
        />
        {/* Parameter Type */}

        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <SearchableSelect
              label="Parameter Type"
              value={field.value}
              icon={ClipboardCheck}
              onChange={field.onChange}
              options={[
                {
                  value: CheckParameterType.QUANTITATIVE,
                  label: "Quantitative",
                },
                {
                  value: CheckParameterType.QUALITATIVE,
                  label: "Qualitative",
                },
              ]}
              placeholder="Select Parameter Type"
              searchPlaceholder="Search Type..."
              disabled={loading}
            />
          )}
        />

        {/* QUANTITIVE */}

        {parameterType === CheckParameterType.QUANTITATIVE && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="isMinMax">Minimum & Maximum Range</Label>
              <Controller
                control={control}
                name="isMinMax"
                render={({ field }) => <Switch id="isMinMax" checked={field.value} onCheckedChange={field.onChange} disabled={loading} />}
              />
            </div>

            {isMinMax && (
              <div className="flex items-center gap-2">
                <TextInput
                  type="number"
                  placeholder="Min"
                  disabled={loading}
                  {...register("min", {
                    setValueAs: (value) => (value === "" ? undefined : Number(value)),
                  })}
                />
                <span className="text-muted-foreground">-</span>
                <TextInput
                  type="number"
                  placeholder="Max"
                  disabled={loading}
                  {...register("max", {
                    setValueAs: (value) => (value === "" ? undefined : Number(value)),
                  })}
                />
              </div>
            )}
          </div>
        )}

        {/* QUALITATIVE */}

        {parameterType === CheckParameterType.QUALITATIVE && (
          <QualitativeOptions
            loading={loading}
            allowedOptions={allowedOptions}
            notAllowedOptions={notAllowedOptions}
            setAllowedOptions={(options, shouldValidate, shouldDirty) =>
              setValue("allowedOptions", options, {
                shouldValidate,
                shouldDirty,
              })
            }
            setNotAllowedOptions={(options, shouldValidate, shouldDirty) =>
              setValue("notAllowedOptions", options, {
                shouldValidate,
                shouldDirty,
              })
            }
          />
        )}
      </div>
    </FormDialog>
  );
}

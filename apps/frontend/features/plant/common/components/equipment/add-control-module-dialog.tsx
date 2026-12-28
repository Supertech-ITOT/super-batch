"use client";

import { useEffect } from "react";
import { Controller, FieldErrors, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { SlidersHorizontal } from "lucide-react";

import FormDialog from "@/common/components/form/form-dialog";
import { TextInput } from "@/common/components/form/text-input";
import SearchableSelect from "@/common/components/form/searchable-select";
import { showApiError } from "@/common/lib/show-api-error";
import { showFormError } from "@/common/lib/show-form-error";
import { toDisplayText } from "@/common/lib/format-enum";

import { useCreateControlModule } from "@/features/plant/control-module/hooks/control-module";
import {
  controlModuleDefaultValues,
  controlModuleSchema,
  ControlModuleSchema,
} from "@/features/plant/control-module/schema/control-module-schema";
import { ControlModuleType } from "@/features/plant/control-module/types/control-module.types";

type Props = {
  open: boolean;
  equipmentId: number;
  equipmentName: string;
  onClose: () => void;
};

export default function AddControlModuleDialog({ open, equipmentId, equipmentName, onClose }: Props) {
  const { mutateAsync: createControlModule, isPending } = useCreateControlModule();
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { isSubmitting },
  } = useForm<ControlModuleSchema>({
    resolver: zodResolver(controlModuleSchema),
    defaultValues: { ...controlModuleDefaultValues, equipmentId },
  });

  useEffect(() => {
    if (open) {
      reset({ ...controlModuleDefaultValues, equipmentId });
    }
  }, [open, equipmentId, reset]);

  const loading = isPending || isSubmitting;

  const onSubmit = async (data: ControlModuleSchema) => {
    try {
      const res = await createControlModule(data);
      toast.success(res.message ?? "Control module created successfully.");
      onClose();
    } catch (error) {
      showApiError(error);
    }
  };

  const onInvalid = (errors: FieldErrors<ControlModuleSchema>) => {
    toast.error(showFormError(errors));
  };

  return (
    <FormDialog
      open={open}
      loading={loading}
      onClose={onClose}
      title="Add Control Module"
      description={`Create a control module under "${equipmentName}".`}
      submitLabel="Create"
      icon={SlidersHorizontal}
      onSubmit={handleSubmit(onSubmit, onInvalid)}
    >
      <div className="space-y-3">
        <TextInput
          label="Name"
          placeholder="Enter control module name"
          disabled={loading}
          value={watch("name")}
          {...register("name")}
        />

        <Controller
          control={control}
          name="controlModuleType"
          render={({ field }) => (
            <SearchableSelect
              label="Type"
              value={field.value}
              onChange={field.onChange}
              options={Object.values(ControlModuleType).map((type) => ({
                label: toDisplayText(type),
                value: type,
              }))}
              placeholder="Select type"
              searchPlaceholder="Search type..."
              disabled={loading}
            />
          )}
        />
      </div>
    </FormDialog>
  );
}

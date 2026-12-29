"use client";

import { useEffect } from "react";
import { Controller, FieldErrors, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Tag } from "lucide-react";

import FormDialog from "@/common/components/form/form-dialog";
import { TextInput } from "@/common/components/form/text-input";
import SearchableSelect from "@/common/components/form/searchable-select";
import OpcUaNodePicker from "@/common/components/opcua-node-picker/opcua-node-picker";
import { Label } from "@/common/components/ui/label";
import { showApiError } from "@/common/lib/show-api-error";
import { showFormError } from "@/common/lib/show-form-error";
import { toDisplayText } from "@/common/lib/format-enum";

import { useCreateTag } from "@/features/plant/tag/hooks/use-tag";
import { useGetOpcUaServerConfigs } from "@/features/plant/opcua/hooks/use-opcua";
import { useOpcUaBrowse } from "@/features/acquisition/hooks/use-opcua-browse";
import { tagDefaultValues, tagSchema, TagSchema } from "@/features/plant/tag/schema/tag-schema";
import { TagDataType } from "@/features/plant/tag/types/tag.types";

type Props = {
  open: boolean;
  controlModuleId: number;
  controlModuleName: string;
  onClose: () => void;
};

export default function AddTagDialog({ open, controlModuleId, controlModuleName, onClose }: Props) {
  const { mutateAsync: createTag, isPending } = useCreateTag();
  const { data: servers } = useGetOpcUaServerConfigs();
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { isSubmitting },
  } = useForm<TagSchema>({
    resolver: zodResolver(tagSchema),
    defaultValues: { ...tagDefaultValues, controlModuleId },
  });

  useEffect(() => {
    if (open) {
      reset({ ...tagDefaultValues, controlModuleId });
    }
  }, [open, controlModuleId, reset]);

  const loading = isPending || isSubmitting;
  const serverConfigId = watch("opcUaServerConfigId");

  const onSubmit = async (data: TagSchema) => {
    try {
      const res = await createTag({
        description: data.description,
        tagName: data.tagName,
        dataType: data.dataType,
        controlModuleId: data.controlModuleId,
        opcUaServerConfigId: data.opcUaServerConfigId,
        nodeId: data.nodeId,
        engineeringUnit: data.engineeringUnit?.trim() || null,
        isHistorized: false,
      });
      toast.success(res.message ?? "Tag created successfully.");
      onClose();
    } catch (error) {
      showApiError(error);
    }
  };

  const onInvalid = (errors: FieldErrors<TagSchema>) => {
    toast.error(showFormError(errors));
  };

  return (
    <FormDialog
      open={open}
      loading={loading}
      onClose={onClose}
      title="Add Tag"
      description={`Create a tag under "${controlModuleName}".`}
      submitLabel="Create"
      icon={Tag}
      onSubmit={handleSubmit(onSubmit, onInvalid)}
    >
      <div className="space-y-3">
        <TextInput
          label="Description"
          placeholder="Enter tag description"
          disabled={loading}
          value={watch("description")}
          {...register("description")}
        />

        <TextInput
          label="Tag Name"
          placeholder="Enter tag identifier"
          disabled={loading}
          value={watch("tagName")}
          {...register("tagName")}
        />

        <Controller
          control={control}
          name="dataType"
          render={({ field }) => (
            <SearchableSelect
              label="Data Type"
              value={field.value}
              onChange={field.onChange}
              options={Object.values(TagDataType).map((type) => ({
                label: toDisplayText(type),
                value: type,
              }))}
              placeholder="Select data type"
              searchPlaceholder="Search data type..."
              disabled={loading}
            />
          )}
        />

        <Controller
          control={control}
          name="opcUaServerConfigId"
          render={({ field }) => (
            <SearchableSelect
              label="OPC UA Server"
              value={field.value || undefined}
              onChange={(val) => {
                if (Array.isArray(val)) return;
                field.onChange(val ?? 0);
              }}
              options={(servers ?? []).map((s) => ({ label: s.name, value: s.id }))}
              placeholder="Select OPC UA server"
              searchPlaceholder="Search server..."
              disabled={loading}
            />
          )}
        />

        <Controller
          control={control}
          name="nodeId"
          render={({ field }) => (
            <div className="space-y-1">
              <Label className="text-sm font-medium">Node ID</Label>
              <OpcUaNodePicker
                serverConfigId={serverConfigId || undefined}
                value={field.value ?? ""}
                onChange={field.onChange}
                useBrowseNodes={useOpcUaBrowse}
              />
            </div>
          )}
        />

        <TextInput
          label="Engineering Unit (Optional)"
          placeholder="e.g. °C, bar, L/min"
          disabled={loading}
          value={watch("engineeringUnit") ?? ""}
          {...register("engineeringUnit")}
        />
      </div>
    </FormDialog>
  );
}

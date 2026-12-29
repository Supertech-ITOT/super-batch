"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { showApiError } from "@/common/lib/show-api-error";
import { useCreateBulkTag, useDeleteBulkTag, useGetTags, useUpdateBulkTag } from "@/features/plant/tag/hooks/use-tag";
import { DeadbandType, LoggingMode, TagDataType, TagRequest, TagResponse } from "@/features/plant/tag/types/tag.types";
import { tagHistorizationSchema } from "@/features/plant/tag/schema/tag-schema";
import { toDisplayText } from "@/common/lib/format-enum";
import type { DataTableCheckboxDialogConfig } from "@/common/components/data-table/data-table-config-dialog";
import { useGetControlModules } from "@/features/plant/control-module/hooks/control-module";
import { useGetOpcUaServerConfigs } from "@/features/plant/opcua/hooks/use-opcua";
import type { UseBrowseNodesHook } from "@/common/components/opcua-node-picker/opcua-browse.utils";
import { tagColumns } from "./tag-column";

type Props = {
  controlModuleId?: number;
  useBrowseNodes?: UseBrowseNodesHook;
};

export function TagHandler({ controlModuleId, useBrowseNodes }: Props) {
  const [selectedTags, setSelectedTags] = useState<TagResponse[]>([]);
  const { data: tags } = useGetTags();
  const { data: controlModules } = useGetControlModules();
  const { data: opcUaServerConfigs } = useGetOpcUaServerConfigs();
  const { mutateAsync: createBulkTag } = useCreateBulkTag();
  const { mutateAsync: updateBulkTag, isPending: isUpdating } = useUpdateBulkTag();
  const { mutateAsync: deleteBulkTag, isPending: isDeleting } = useDeleteBulkTag();

  const filteredTags = useMemo(
    () => (tags ?? []).filter((tag) => !controlModuleId || tag.controlModuleId === controlModuleId),
    [tags, controlModuleId],
  );
  const controlModuleOptions = useMemo(
    () =>
      (controlModules ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [controlModules],
  );

  const opcUaServerOptions = useMemo(
    () =>
      (opcUaServerConfigs ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [opcUaServerConfigs],
  );
  const columns = useMemo(
    () => tagColumns({ controlModuleOptions, opcUaServerOptions, useBrowseNodes }),
    [controlModuleOptions, opcUaServerOptions, useBrowseNodes],
  );
  const mapToRequest = (row: TagResponse): TagRequest => {
    const isHistorized = Boolean(row.isHistorized);
    return {
      description: row.description,
      tagName: row.tagName,
      dataType: row.dataType,
      controlModuleId: row.controlModuleId,
      opcUaServerConfigId: row.opcUaServerConfigId,
      nodeId: row.nodeId,
      engineeringUnit: row.engineeringUnit?.trim() ? row.engineeringUnit.trim() : null,
      isHistorized,
      loggingMode: isHistorized ? (row.loggingMode ?? null) : null,
      loggingInterval: isHistorized ? (row.loggingInterval ?? null) : null,
      deadbandValue: isHistorized ? (row.deadbandValue ?? null) : null,
      deadbandType: isHistorized ? (row.deadbandType ?? null) : null,
      trueStateText: isHistorized ? (row.trueStateText?.trim() || null) : null,
      falseStateText: isHistorized ? (row.falseStateText?.trim() || null) : null,
    };
  };

  const handleSave = async (rows: TagResponse[]) => {
    try {
      const payload: TagRequest[] = rows.map(mapToRequest);

      const res = await createBulkTag(payload);
      toast.success(res.message ?? "Tags created successfully.");
    } catch (error) {
      showApiError(error);
      throw error;
    }
  };

  const handleUpdate = async (rows: TagResponse[]) => {
    try {
      const ids = rows.map(({ id }) => id);
      const payload: TagRequest[] = rows.map(mapToRequest);

      const res = await updateBulkTag({
        ids,
        tag: payload,
      });

      toast.success(res.message ?? "Tags updated successfully.");
    } catch (error) {
      showApiError(error);
      throw error;
    }
  };

  const handleDelete = async (rows: TagResponse[]) => {
    try {
      const ids = rows.map(({ id }) => id);
      const res = await deleteBulkTag(ids);
      toast.success(res.message ?? "Tags deleted successfully.");
    } catch (error) {
      showApiError(error);
      throw error;
    }
  };

  const checkboxDialog = useMemo<DataTableCheckboxDialogConfig>(
    () => ({
      columnId: "isHistorized",
      title: "Tag Historization Configuration",
      description: "Configure historical logging settings required when historization is enabled.",
      submitLabel: "Save Configuration",
      validationSchema: tagHistorizationSchema,
      fields: [
        {
          name: "loggingMode",
          label: "Logging Mode",
          type: "select",
          required: true,
          options: Object.values(LoggingMode).map((mode) => ({
            label: toDisplayText(mode),
            value: mode,
          })),
        },
        {
          name: "loggingInterval",
          label: "Logging Interval",
          type: "number",
          required: true,
          min: 1,
          step: 1,
          suffix: "min",
          placeholder: "e.g. 5",
        },
        {
          name: "deadbandValue",
          label: "Deadband Value",
          type: "number",
          required: true,
          min: 0,
          placeholder: "e.g. 0.5",
        },
        {
          name: "deadbandType",
          label: "Deadband Type",
          type: "select",
          required: true,
          options: Object.values(DeadbandType).map((type) => ({
            label: toDisplayText(type),
            value: type,
          })),
        },
        {
          name: "trueStateText",
          label: "True State Text (Optional)",
          type: "text",
          required: false,
          placeholder: "e.g. Running / Open / ON",
        },
        {
          name: "falseStateText",
          label: "False State Text (Optional)",
          type: "text",
          required: false,
          placeholder: "e.g. Stopped / Closed / OFF",
        },
      ],
    }),
    [],
  );

  const createEmptyRow = (): TagResponse => ({
    id: 0,
    description: "",
    tagName: "",
    dataType: TagDataType.STRING,
    controlModuleId: controlModuleId ?? 0,
    controlModuleName: "",
    opcUaServerConfigId: 0,
    opcUaServerConfigName: "",
    nodeId: "",
    engineeringUnit: "",
    isHistorized: false,
    loggingMode: null,
    loggingInterval: null,
    deadbandValue: null,
    deadbandType: null,
    trueStateText: null,
    falseStateText: null,
  });

  return {
    data: filteredTags,
    columns,
    checkboxDialog,
    selectedTags,
    setSelectedTags,
    handleSave,
    handleUpdate,
    handleDelete,
    createEmptyRow,
    isUpdating,
    isDeleting,
  };
}

"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { showApiError } from "@/common/lib/show-api-error";
import { useCreateBulkTag, useDeleteBulkTag, useGetTags, useUpdateBulkTag } from "@/features/plant/tag/hooks/use-tag";
import { TagDataType, TagRequest, TagResponse } from "@/features/plant/tag/types/tag.types";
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
  const handleSave = async (rows: TagResponse[]) => {
    try {
      const payload: TagRequest[] = rows.map(({ name, tagName, description, dataType, controlModuleId, opcUaServerConfigId, nodeId }) => ({
        name,
        tagName,
        description,
        dataType,
        controlModuleId,
        opcUaServerConfigId,
        nodeId,
      }));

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
      const payload: TagRequest[] = rows.map(({ name, tagName, description, dataType, controlModuleId, opcUaServerConfigId, nodeId }) => ({
        name,
        tagName,
        description,
        dataType,
        controlModuleId,
        opcUaServerConfigId,
        nodeId,
      }));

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

  const createEmptyRow = (): TagResponse => ({
    id: 0,
    name: "",
    tagName: "",
    description: "",
    dataType: TagDataType.STRING,
    controlModuleId: controlModuleId ?? 0,
    controlModuleName: "",
    opcUaServerConfigId: 0,
    opcUaServerConfigName: "",
    nodeId: "",
  });

  return {
    data: filteredTags,
    columns,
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

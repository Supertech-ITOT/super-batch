"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toDisplayText } from "@/common/lib/format-enum";
import { TagDataType, TagResponse } from "@/features/plant/tag/types/tag.types";
import type { UseBrowseNodesHook } from "@/common/components/opcua-node-picker/opcua-browse.utils";

interface TagColumnProps {
  controlModuleOptions: { label: string; value: number }[];
  opcUaServerOptions: { label: string; value: number }[];
  useBrowseNodes?: UseBrowseNodesHook;
}

export const tagColumns = ({ controlModuleOptions, opcUaServerOptions, useBrowseNodes }: TagColumnProps): ColumnDef<TagResponse>[] => [
  {
    accessorKey: "tagName",
    header: "Tag Name",
    meta: { align: "center", inlineEditor: "text" },
  },
  {
    accessorKey: "description",
    header: "Description",
    meta: { align: "left", inlineEditor: "text" },
  },
  {
    accessorKey: "dataType",
    header: "Data Type",
    cell: ({ row }) => toDisplayText(row.original.dataType),
    meta: {
      align: "center",
      inlineEditor: "select",
      options: Object.values(TagDataType).map((value) => ({
        label: toDisplayText(value),
        value,
      })),
    },
  },
  {
    accessorKey: "controlModuleId",
    header: "Control Module",
    cell: ({ row }) => row.original.controlModuleName || "-",
    meta: {
      align: "center",
      inlineEditor: "select",
      options: controlModuleOptions,
    },
  },
  {
    accessorKey: "opcUaServerConfigId",
    header: "OPCUA Server",
    cell: ({ row }) => row.original.opcUaServerConfigName || "-",
    meta: {
      align: "center",
      inlineEditor: "select",
      options: opcUaServerOptions,
    },
  },
  {
    accessorKey: "nodeId",
    header: "Node Id",
    cell: ({ row }) => row.original.nodeId || "-",
    meta: {
      align: "center",
      inlineEditor: "opcua-node",
      useBrowseNodes,
      getServerConfigId: (row) => row.opcUaServerConfigId,
    },
  },
  {
    accessorKey: "engineeringUnit",
    header: "Eng. Unit",
    cell: ({ row }) => row.original.engineeringUnit || "-",
    meta: {
      align: "center",
      inlineEditor: "text",
    },
  },
  {
    accessorKey: "isHistorized",
    header: "Historized",
    meta: {
      align: "center",
      inlineEditor: "checkbox",
    },
  },
];

"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toDisplayText } from "@/common/lib/format-enum";
import { TagDataType, TagResponse } from "@/features/plant/tag/types/tag.types";

interface TagColumnProps {
  controlModuleOptions: { label: string; value: number }[];
  opcUaServerOptions: { label: string; value: number }[];
}

export const tagColumns = ({ controlModuleOptions, opcUaServerOptions }: TagColumnProps): ColumnDef<TagResponse>[] => [
  {
    accessorKey: "name",
    header: "Name",
    meta: { align: "left", inlineEditor: "text", required: true },
  },
  {
    accessorKey: "tagName",
    header: "Tag Name",
    meta: { align: "center", inlineEditor: "text", required: true },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => row.original.description || "-",
    meta: { align: "center", inlineEditor: "text" },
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
      required: true,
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
      required: true,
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
      required: true,
    },
  },
  {
    accessorKey: "nodeId",
    header: "Node Id",
    cell: ({ row }) => row.original.nodeId || "-",
    meta: { align: "center", inlineEditor: "text" },
  },
];

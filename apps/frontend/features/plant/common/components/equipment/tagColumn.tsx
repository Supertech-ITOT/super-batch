"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toDisplayText } from "@/common/lib/format-enum";
import { TagResponse } from "@/features/plant/tag/types/tag.types";

export const tagColumns: ColumnDef<TagResponse>[] = [
  {
    accessorKey: "name",
    header: "Name",
    meta: { align: "center" },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => row.original.description || "-",
    meta: { align: "center" },
  },
  {
    accessorKey: "tagName",
    header: "Tag Name",
    meta: { align: "center" },
  },
  {
    accessorKey: "dataType",
    header: "Data Type",
    cell: ({ row }) => toDisplayText(row.original.dataType),
    meta: { align: "center" },
  },
  {
    accessorKey: "controlModuleName",
    header: "Control Module",
    meta: { align: "center" },
  },
  {
    accessorKey: "opcUaServerConfigName",
    header: "OPCUA Server",
    cell: ({ row }) => row.original.opcUaServerConfigName || "-",
    meta: { align: "center" },
  },
  {
    accessorKey: "nodeId",
    header: "Node Id",
    cell: ({ row }) => row.original.nodeId || "-",
    meta: { align: "center" },
  },
];

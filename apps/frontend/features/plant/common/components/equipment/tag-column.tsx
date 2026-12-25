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
    accessorKey: "name",
    header: "Name",
    meta: { align: "left", inlineEditor: "text" },
  },
  {
    accessorKey: "tagName",
    header: "Tag Name",
    meta: { align: "center", inlineEditor: "text" },
  },
  {
    accessorKey: "description",
    header: "Description",
    size: 500,
    cell: ({ row }) => {
      const desc = row.original.description;
      return (
        <span className="wrap-break-word whitespace-normal line-clamp-2 leading-5" title={desc}>
          {desc}
        </span>
      );
    },
    meta: {
      align: "left",
      inlineEditor: "text",
    },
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
];

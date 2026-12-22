"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format, isValid, parseISO } from "date-fns";

import { toDisplayText } from "@/common/lib/format-enum";
import { Badge } from "@/common/components/ui/badge";
import { MaterialResponse, MaterialTypeBadgeStyles } from "../types/material.types";

const formatDate = (value: string | null | undefined): string => {
  if (!value) return "—";
  const date = parseISO(value);
  if (!isValid(date)) return "—";
  return format(date, "dd MMM yyyy, hh:mm a");
};

export const columns: ColumnDef<MaterialResponse>[] = [
  {
    accessorKey: "id",
    header: "ID",
    size: 40,
    minSize: 40,
    maxSize: 40,
    meta: {
      align: "center",
    },
  },
  {
    accessorKey: "name",
    header: "Material Name",
    meta: {
      align: "left",
    },
  },
  {
    accessorKey: "code",
    header: "Material Code",
    meta: {
      align: "center",
    },
  },
  {
    accessorKey: "materialType",
    header: "Material Type",
    cell: ({ row }) => {
      const type = row.original.materialType;

      if (!type) return "—";

      return (
        <Badge variant="outline" className={MaterialTypeBadgeStyles[type as keyof typeof MaterialTypeBadgeStyles]}>
          {toDisplayText(type)}
        </Badge>
      );
    },
    meta: {
      align: "center",
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const description = row.original.description;

      return (
        <div className="wrap-break-word whitespace-normal line-clamp-2 leading-5" title={description || undefined}>
          {description || "—"}
        </div>
      );
    },
    meta: {
      align: "left",
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => formatDate(row.original.createdAt),
    meta: {
      align: "center",
    },
  },
  {
    accessorKey: "updatedAt",
    header: "Last Updated",
    cell: ({ row }) => formatDate(row.original.updatedAt),
    meta: {
      align: "center",
    },
  },
];

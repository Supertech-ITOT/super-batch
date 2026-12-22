"use client";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";
import { RoleResponse } from "@/features/manager/role/types/role.types";

export const columns = (totalModules: number): ColumnDef<RoleResponse>[] => [
  {
    accessorKey: "name",
    header: "Role",
    size: 220,
    meta: {
      align: "left",
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <div className="w-full wrap-break-word whitespace-normal line-clamp-2" title={row.original.description}>
        {row.original.description || "-"}
      </div>
    ),
  },
  {
    id: "permission",
    header: "Permissions",
    size: 140,
    cell: ({ row }) => {
      const permissions = row.original.permissions;
      const assigned = permissions.reduce((count, p) => count + (p.access ? 1 : 0), 0);
      return (
        <Badge variant="outline" className="gap-1">
          <ShieldCheck className="size-3.5" />
          {assigned} / {totalModules}
        </Badge>
      );
    },
    meta: {
      align: "center",
    },
  },
  {
    id: "lastModified",
    header: "Last Modified",
    size: 190,
    cell: ({ row }) => {
      const value = row.original.updatedAt || row.original.createdAt;

      if (!value || new Date(value).getTime() === 0) {
        return "-";
      }

      return format(new Date(value), "dd MMM yyyy hh:mm a");
    },
    meta: {
      align: "center",
    },
  },
];
export default columns;

"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Circle } from "lucide-react";
import { UserResponse } from "@/features/manager/user/types/user.types";
import { format } from "date-fns";
import { getColorByText } from "@/common/utils/color.util";
import { Badge } from "@/common/components/ui/badge";

export const columns: ColumnDef<UserResponse>[] = [
  {
    id: "name",
    accessorKey: "name",
    header: "User",
    cell: ({ row }) => {
      const user = row.original;
      if (!user) return "-";
      const initials = user.name
        ?.split(" ")
        .map((word) => word[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();
      return (
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${getColorByText(user.name)}`}>
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-medium truncate">{user.name}</span>
            <span className="text-xs text-muted-foreground truncate">{user.email}</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "role",
    header: "Role",
    size: 160,
    meta: {
      align: "center",
    },
    cell: ({ row }) => (
      <Badge variant={"outline"} className={getColorByText(row.original.roleName)}>
        <Circle className="size-2.5 fill-current" />
        {row.original.roleName}
      </Badge>
    ),
  },
  {
    accessorKey: "lastLogin",
    header: "Last Login",
    size: 190,
    meta: {
      align: "center",
    },
    cell: ({ row }) => {
      const value = row.original.lastLoginAt;

      if (!value || new Date(value).getTime() === 0) {
        return "-";
      }

      return format(new Date(value), "dd MMM yyyy hh:mm a");
    },
  },
  {
    id: "lastModified",
    header: "Last Modified",
    size: 190,
    meta: {
      align: "center",
    },
    cell: ({ row }) => {
      const value = row.original.updatedAt || row.original.createdAt;

      if (!value || new Date(value).getTime() === 0) {
        return "-";
      }

      return format(new Date(value), "dd MMM yyyy hh:mm a");
    },
  },
];
export default columns;

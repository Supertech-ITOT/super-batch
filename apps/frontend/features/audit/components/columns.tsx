import { ColumnDef } from "@tanstack/react-table";
import UserAvatar from "@/common/components/user-avatar";
import { ActionTypeBadgeStyles, BatchAuditResponse } from "../types/audit.types";
import { format } from "date-fns";
import { toDisplayText } from "@/common/lib/format-enum";
import { Badge } from "@/common/components/ui/badge";
import { getColorByText } from "@/common/utils/color.util";
import { Circle } from "lucide-react";
import { EntityItemMap, OperationRoutes } from "@/features/manager/module/types/module.types";

export const columns: ColumnDef<BatchAuditResponse>[] = [
  {
    id: "action",
    header: "Action",
    size: 140,
    meta: {
      align: "center",
    },
    cell: ({ row }) => {
      const type = row.original.action;
      return (
        <Badge variant="outline" className={ActionTypeBadgeStyles[type as keyof typeof ActionTypeBadgeStyles]}>
          {toDisplayText(type)}
        </Badge>
      );
    },
  },
  {
    id: "entity",
    header: "Entity",
    size: 150,
    meta: {
      align: "left",
    },
    cell: ({ row }) => {
      const entity = EntityItemMap[row.original.entity];
      const Icon = entity?.icon;
      return (
        <div className="flex min-w-0 items-center gap-2">
          {Icon && <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />}
          <span className="truncate">{entity?.label ?? toDisplayText(row.original.entity)}</span>
        </div>
      );
    },
  },
  {
    id: "module",
    header: "Module",
    size: 145,
    meta: {
      align: "left",
    },
    cell: ({ row }) => {
      const module = OperationRoutes.find((route) => route.module === row.original.module);
      const Icon = module?.icon;
      return (
        <div className="flex min-w-0 items-center gap-2">
          {Icon && <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />}
          <span className="truncate">{module?.label ?? toDisplayText(row.original.module)}</span>
        </div>
      );
    },
  },
  {
    id: "performedBy",
    header: "Performed By",
    cell: ({ row }) => {
      const user = row.original.performedBy;
      if (!user) return "-";
      return (
        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar name={user.name} />

            <div className="min-w-0 text-left">
              <p className="truncate font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <Badge variant="outline" className={`h-6 shrink-0 text-[11px] ${getColorByText(user.role)}`}>
            <Circle className="size-2.5 fill-current" />
            {user.role}
          </Badge>
        </div>
      );
    },
  },
  {
    id: "performedAt",
    header: "Performed At",
    size: 120,
    meta: {
      align: "center",
    },
    cell: ({ row }) => {
      const value = row.original.performedAt;
      if (!value) return "-";
      const date = new Date(value);
      return (
        <div className="flex flex-col items-center leading-tight">
          <span className="text-xs font-medium">{format(date, "dd MMM yyyy")}</span>
          <span className="text-[11px] text-muted-foreground">{format(date, "hh:mm a")}</span>
        </div>
      );
    },
  },
];

export default columns;

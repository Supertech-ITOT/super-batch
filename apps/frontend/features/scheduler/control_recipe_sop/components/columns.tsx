import { ColumnDef } from "@tanstack/react-table";
import { ControlRecipeSOPResponse } from "../types/control_recipe-sop-types";
import { minutesToADuration } from "@/common/utils/duration.util";
import { Badge } from "@/common/components/ui/badge";
import { getColorByText } from "@/common/utils/color.util";
import { CollapsibleDataTable } from "@/common/components/data-table/collapsible-data-table";
import { ArrowRightLeft, Circle, Play } from "lucide-react";

export const columns: ColumnDef<ControlRecipeSOPResponse>[] = [
  {
    accessorKey: "stepNo",
    header: "Step",
    size: 56,
    cell: ({ row }) => (
      <div className="mx-auto flex size-7 items-center justify-center rounded-full bg-primary/10 shadow-xs">
        <span className="text-xs font-bold text-primary">{row.original.stepNo}</span>
      </div>
    ),
    meta: {
      align: "center",
    },
  },
  {
    accessorKey: "message",
    header: "Message",
    cell: ({ row }) => (
      <div className="min-w-40 max-w-xs wrap-break-word whitespace-normal text-xs leading-snug line-clamp-2" title={row.original.message}>
        {row.original.message || "-"}
      </div>
    ),
  },
  {
    accessorKey: "stdTime",
    header: "Std Time",
    size: 90,
    meta: {
      align: "center",
    },
    cell: ({ row }) => <span className="whitespace-nowrap text-xs font-medium">{minutesToADuration(row.original.stdTime)}</span>,
  },
  {
    id: "transitionAction",
    header: "Process",
    cell: ({ row }) => (
      <div className="space-y-1 text-left">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <div className="flex size-4.5 items-center justify-center rounded bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              <ArrowRightLeft className="size-2.5" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">Transition</span>
          </div>

          <Badge variant="outline" className={`px-1.5 py-0 text-[10px] ${getColorByText(row.original.transitionName)}`}>
            {row.original.transitionName}
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <div className="flex size-4.5 items-center justify-center rounded bg-pink-100 text-pink-600 dark:bg-pink-950/40 dark:text-pink-400">
              <Play className="size-2.5 fill-current" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">Action</span>
          </div>

          <Badge variant="outline" className={`px-1.5 py-0 text-[10px] ${getColorByText(row.original.actionName)}`}>
            {row.original.actionName}
          </Badge>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "parameters",
    header: "Parameters",
    meta: {
      align: "center",
    },
    cell: ({ row }) => (
      <CollapsibleDataTable
        title="Parameter(s)"
        data={row.original.parameters}
        columns={[
          {
            header: "Sr.",
            render: (_, index) => index + 1,
          },
          {
            header: "Name",
            cellClassName: "text-left",
            render: (i) => i.parameterName,
          },
          {
            header: "Std Value",
            cellClassName: "text-right",
            render: (i) => i.stdValue.toFixed(2),
          },
        ]}
      />
    ),
  },
  {
    accessorKey: "materials",
    header: "Materials",
    meta: {
      align: "center",
    },
    cell: ({ row }) => (
      <CollapsibleDataTable
        title="Material(s)"
        data={row.original.materials}
        columns={[
          {
            header: "Sr.",
            render: (_, index) => index + 1,
          },
          {
            header: "Name",
            cellClassName: "text-left",
            render: (i) => i.materialName,
          },
          {
            header: "Std Qty",
            cellClassName: "text-right",
            render: (i) => i.stdQty.toFixed(2),
          },
        ]}
      />
    ),
  },
  {
    id: "sourceDestination",
    header: "Source → Dest",
    size: 120,
    meta: {
      align: "center",
    },
    cell: ({ row }) => {
      const { fromEquipment, toEquipment } = row.original;
      return (
        <div className="flex items-center justify-center gap-1 whitespace-nowrap text-xs font-medium">
          {fromEquipment && (
            <>
              <span>{fromEquipment.code}</span>
              <span className="text-muted-foreground">→</span>
            </>
          )}
          <span>{toEquipment?.code ?? "-"}</span>
        </div>
      );
    },
  },
];

export default columns;

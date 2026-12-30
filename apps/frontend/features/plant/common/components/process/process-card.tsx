"use client";

import { ColumnDef } from "@tanstack/react-table";
import { LucideIcon, PencilLine, Plus, Trash2 } from "lucide-react";
import { Separator } from "@/common/components/ui/separator";
import { Button } from "@/common/components/ui/button";
import { DataTable } from "@/common/components/data-table/data-table";
import DataTableSearch from "@/common/components/data-table/data-table-search";

export type ProcessEntity = "parameter" | "transition" | "action";
export type ProcessAction = "create" | "edit" | "delete";

type ProcessRow = {
  id: number;
};

type Props<T extends ProcessRow> = {
  entity: ProcessEntity;
  label: string;
  desc: string;
  icon: LucideIcon;
  color: string;
  count: number;

  columns: ColumnDef<T>[];
  data: T[];

  openDialog: (entity: ProcessEntity, action: ProcessAction, id?: number | null) => void;
};

export default function ProcessCard<T extends ProcessRow>({
  entity,
  label,
  desc,
  icon: Icon,
  color,
  count,
  columns,
  data,
  openDialog,
}: Props<T>) {
  return (
    <div className="relative flex min-h-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-sm p-2 transition-all hover:shadow-lg">
      <Icon className="pointer-events-none absolute -bottom-10 -right-10 size-44 opacity-[0.05]" style={{ color }} />
      <div className="flex items-center justify-between gap-2 p-3 sm:p-4">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl shadow sm:size-20" style={{ backgroundColor: color }}>
            <Icon className="size-8 text-white sm:size-12" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold sm:text-lg">{label}</h2>
            <p className="text-xs text-muted-foreground sm:text-sm">{desc}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <p className="text-xl font-bold sm:text-2xl" style={{ color }}>
            {count}
          </p>
          <p className="text-[11px] text-muted-foreground sm:text-xs">Records</p>
        </div>
      </div>
      <Separator className="my-2" />
      <DataTable
        columns={columns}
        data={data}
        pageSize={10}
        toolbar={(table) => (
          <div className="flex items-center gap-2">
            <DataTableSearch table={table} column="name" placeholder={`Search ${label.toLowerCase()}...`} />
            <Button className="ml-auto text-white" onClick={() => openDialog(entity, "create")}>
              <Plus className="mr-2 h-4 w-4" />
              Add {label}
            </Button>
          </div>
        )}
        contextMenu={{
          label: "Actions",
          items: [
            {
              label: "Edit",
              icon: PencilLine,
              onClick: (row) => openDialog(entity, "edit", row.id),
            },
            {
              label: "Delete",
              icon: Trash2,
              onClick: (row) => openDialog(entity, "delete", row.id),
              variant: "destructive",
            },
          ],
        }}
      />
    </div>
  );
}

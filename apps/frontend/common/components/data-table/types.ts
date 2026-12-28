import { ColumnDef, Table } from "@tanstack/react-table";
import { LucideIcon } from "lucide-react";
import z from "zod";
import type { DataTableCheckboxDialogConfig } from "./data-table-config-dialog";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  pageSize?: number;
  toolbar?: (table: Table<TData>) => React.ReactNode;
  emptyMessage?: string;
  className?: string;
  rowClassName?: string | ((row: TData | undefined) => string);
  tableClassName?: string;
  showPagination?: boolean;
  enableInlineAdd?: boolean;
  createEmptyRow?: () => TData;
  enableSelection?: boolean;
  onSelectionChange?: (rows: TData[]) => void;
  onSaveNewRows?: (rows: TData[]) => void | Promise<void>;
  enableDelete?: boolean;
  onDeleteSelected?: (rows: TData[]) => void | Promise<void>;
  isDeleting?: boolean;
  enableInlineEdit?: boolean;
  onUpdateRows?: (rows: TData[]) => Promise<void>;
  isUpdating?: boolean;
  contextMenu?: {
    label?: string;
    items: {
      label: string;
      icon?: LucideIcon;
      variant?: "default" | "destructive";
      show?: (row: TData) => boolean;
      onClick: (row: TData) => void;
    }[];
  };
  serverPagination?: {
    pageIndex: number;
    pageCount: number;
    onPageChange: (pageIndex: number) => void;
  };
  onRowClick?: (row: TData) => void;
  isRowSelected?: (row: TData) => boolean;
  compact?: boolean;
  showEmptyRows?: boolean;
  fitContent?: boolean;
  createValidationSchema?: z.ZodType;
  updateValidationSchema?: z.ZodType;
  checkboxDialog?: DataTableCheckboxDialogConfig;
}

export const alignClass = { left: "text-left", center: "text-center", right: "text-right" };

"use client";

import { useState } from "react";
import { flexRender, Row } from "@tanstack/react-table";
import { Settings2 } from "lucide-react";
import { TableCell, TableRow } from "@/common/components/ui/table";
import { Checkbox } from "@/common/components/ui/checkbox";
import { Button } from "@/common/components/ui/button";
import { Input } from "@/common/components/ui/input";
import SearchableSelect from "../form/searchable-select";
import OpcUaNodePicker from "../opcua-node-picker/opcua-node-picker";
import { alignClass, DataTableProps } from "./types";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuTrigger } from "../ui/context-menu";

interface DataTableEditableRowProps<TData> {
  row: Row<TData>;
  rowClassName: string | ((row: TData) => string);
  contextMenu?: DataTableProps<TData, unknown>["contextMenu"];
  onClick?: () => void;
  isSelected?: boolean;
  compact?: boolean;
  explicitSizeColumnIds: Set<string>;
  onCellChange: (row: TData, key: string, value: unknown) => void;
  checkboxDialogColumnId?: string;
  onCheckboxDialogRequest?: (row: TData, rowIndex: number) => void;
}

export default function DataTableEditableRow<TData>({
  row,
  rowClassName,
  contextMenu,
  onClick,
  isSelected,
  compact = false,
  explicitSizeColumnIds,
  onCellChange,
  checkboxDialogColumnId,
  onCheckboxDialogRequest,
}: DataTableEditableRowProps<TData>) {
  const [editingCell, setEditingCell] = useState<string | null>(null);

  const className = typeof rowClassName === "function" ? rowClassName(row.original) : rowClassName;

  const selectedClass = isSelected
    ? "bg-linear-to-r from-primary/10 via-primary/5 to-transparent border-0 border-l-3! border-primary hover:from-primary/12 hover:via-primary/6 hover:to-transparent"
    : "hover:bg-muted/50";

  const cells = (
    <>
      {row.getVisibleCells().map((cell) => {
        const meta = cell.column.columnDef.meta;
        const editor = meta?.inlineEditor;

        const isEditing = editingCell === cell.id;
        const isCheckbox = editor === "checkbox";
        const isEditable = !!editor && cell.column.id !== "select" && !isCheckbox;

        const value = cell.getValue();

        const handleChange = (newValue: unknown) => {
          onCellChange(row.original, cell.column.id, newValue);
        };

        const isFixed = explicitSizeColumnIds.has(cell.column.id);

        return (
          <TableCell
            key={cell.id}
            style={
              isFixed
                ? {
                    width: cell.column.getSize(),
                    minWidth: cell.column.getSize(),
                    maxWidth: cell.column.getSize(),
                  }
                : undefined
            }
            onDoubleClick={(event) => {
              if (!isEditable) return;

              event.stopPropagation();
              setEditingCell(cell.id);
            }}
            className={`border-r last:border-r-0 ${
              cell.column.id === "select"
                ? "px-0 has-[[role=checkbox]]:pr-0 text-center"
                : compact
                  ? "px-1.5 py-1 text-[10px] sm:px-2 sm:py-1.5 sm:text-xs"
                  : "px-2 py-2 text-xs sm:px-4 sm:py-2 sm:text-sm"
            } ${alignClass[meta?.align ?? "left"]} ${isEditable ? "cursor-pointer" : ""}`}
          >
            {cell.column.id === "select" ? (
              <div className="flex justify-center items-center">{flexRender(cell.column.columnDef.cell, cell.getContext())}</div>
            ) : isCheckbox ? (
              <div
                className="flex items-center justify-center gap-1.5"
                onClick={(event) => event.stopPropagation()}
              >
                <Checkbox
                  className="size-4 shrink-0"
                  checked={Boolean(value)}
                  onCheckedChange={(checked) => {
                    const next = Boolean(checked);
                    if (next && checkboxDialogColumnId === cell.column.id && onCheckboxDialogRequest) {
                      onCheckboxDialogRequest(row.original, row.index);
                      return;
                    }
                    handleChange(next);
                  }}
                />
                {Boolean(value) && checkboxDialogColumnId === cell.column.id && onCheckboxDialogRequest && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-primary"
                    title="Configure"
                    onClick={() => onCheckboxDialogRequest(row.original, row.index)}
                  >
                    <Settings2 className="size-3.5" />
                  </Button>
                )}
              </div>
            ) : isEditing && editor === "text" ? (
              <Input
                autoFocus
                value={String(value ?? "")}
                onChange={(event) => handleChange(event.target.value)}
                onBlur={() => setEditingCell(null)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === "Escape") {
                    event.stopPropagation();
                    setEditingCell(null);
                  }
                }}
                onClick={(event) => event.stopPropagation()}
                className="h-7 min-w-24 max-w-full px-2 text-xs sm:h-8 sm:px-3 sm:text-sm"
                placeholder="Enter value"
              />
            ) : isEditing && editor === "select" ? (
              <div onClick={(event) => event.stopPropagation()}>
                <SearchableSelect
                  options={meta?.options ?? []}
                  value={value as string | number | undefined}
                  onChange={(selectedValue) => {
                    if (selectedValue === undefined || Array.isArray(selectedValue)) {
                      return;
                    }

                    handleChange(selectedValue);
                    setEditingCell(null);
                  }}
                  placeholder="Select..."
                  searchPlaceholder="Search..."
                  className="h-7 min-w-28 max-w-full text-xs sm:h-8 sm:text-sm"
                />
              </div>
            ) : isEditing && editor === "opcua-node" && meta?.useBrowseNodes ? (
              <OpcUaNodePicker
                serverConfigId={meta.getServerConfigId?.(row.original)}
                value={String(value ?? "")}
                onChange={handleChange}
                useBrowseNodes={meta.useBrowseNodes}
                onDone={() => setEditingCell(null)}
              />
            ) : (
              <div>{flexRender(cell.column.columnDef.cell, cell.getContext())}</div>
            )}
          </TableCell>
        );
      })}
    </>
  );

  const tableRow = (
    <TableRow onClick={onClick} className={`${className} cursor-pointer ${selectedClass}`}>
      {cells}
    </TableRow>
  );

  if (!contextMenu) {
    return tableRow;
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{tableRow}</ContextMenuTrigger>

      <ContextMenuContent>
        {contextMenu.label && <ContextMenuLabel>{contextMenu.label}</ContextMenuLabel>}

        {contextMenu.items
          .filter((item) => item.show?.(row.original) ?? true)
          .map((item) => {
            const Icon = item.icon;

            return (
              <ContextMenuItem key={item.label} variant={item.variant} onClick={() => item.onClick(row.original)}>
                {Icon && <Icon className="size-4" />}
                {item.label}
              </ContextMenuItem>
            );
          })}
      </ContextMenuContent>
    </ContextMenu>
  );
}

"use client";

import { Input } from "@/common/components/ui/input";
import { Button } from "@/common/components/ui/button";
import { Checkbox } from "@/common/components/ui/checkbox";
import { TableCell, TableRow } from "@/common/components/ui/table";
import { ColumnDef } from "@tanstack/react-table";
import { Settings2, Trash2 } from "lucide-react";
import SearchableSelect from "../form/searchable-select";
import OpcUaNodePicker from "../opcua-node-picker/opcua-node-picker";

interface DataTableInlineAddProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  rows: TData[];
  onChange: (rows: TData[]) => void;
  enableSelection?: boolean;
  checkboxDialogColumnId?: string;
  onCheckboxDialogRequest?: (row: TData, rowIndex: number) => void;
}

export default function DataTableInlineAdd<TData, TValue>({
  columns,
  rows,
  onChange,
  enableSelection = false,
  checkboxDialogColumnId,
  onCheckboxDialogRequest,
}: DataTableInlineAddProps<TData, TValue>) {
  const updateCell = (rowIndex: number, key: string, value: unknown) => {
    onChange(rows.map((row, index) => (index === rowIndex ? ({ ...row, [key]: value } as TData) : row)));
  };

  const removeRow = (rowIndex: number) => {
    onChange(rows.filter((_, index) => index !== rowIndex));
  };

  const renderRemoveButton = (rowIndex: number) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={() => removeRow(rowIndex)}
      title="Remove row"
      aria-label="Remove row"
      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );

  return (
    <>
      {rows.map((row, rowIndex) => (
        <TableRow key={`new-${rowIndex}`} className="h-12">
          {enableSelection && (
            <TableCell className="w-10 min-w-10 p-0 text-center">
              <div className="flex items-center justify-center">{renderRemoveButton(rowIndex)}</div>
            </TableCell>
          )}

          {columns.map((column, cellIndex) => {
            const key = "accessorKey" in column ? String(column.accessorKey) : "";

            const value = key ? (row as Record<string, unknown>)[key] : undefined;

            const meta = column.meta;
            const isLastCell = cellIndex === columns.length - 1;

            return (
              <TableCell key={key || cellIndex}>
                <div className={!enableSelection && isLastCell ? "flex items-center gap-1" : undefined}>
                  {meta?.inlineEditor === "text" && (
                    <Input
                      value={String(value ?? "")}
                      onChange={(e) => updateCell(rowIndex, key, e.target.value)}
                      placeholder="Enter value"
                      className="h-7 min-w-24 max-w-full px-2 text-xs sm:h-8 sm:px-3 sm:text-sm"
                    />
                  )}

                  {meta?.inlineEditor === "select" && (
                    <SearchableSelect
                      options={meta.options ?? []}
                      value={value as string | number | undefined}
                      onChange={(selectedValue) => {
                        if (selectedValue === undefined || Array.isArray(selectedValue)) return;

                        updateCell(rowIndex, key, selectedValue);
                      }}
                      placeholder="Select..."
                      searchPlaceholder="Search..."
                      className="h-7 min-w-28 max-w-full text-xs sm:h-8 sm:text-sm"
                    />
                  )}

                  {meta?.inlineEditor === "opcua-node" && meta.useBrowseNodes && (
                    <OpcUaNodePicker
                      serverConfigId={meta.getServerConfigId?.(row)}
                      value={String(value ?? "")}
                      onChange={(newValue) => updateCell(rowIndex, key, newValue)}
                      useBrowseNodes={meta.useBrowseNodes}
                    />
                  )}

                  {meta?.inlineEditor === "checkbox" && (
                    <div className="flex items-center justify-center gap-1.5">
                      <Checkbox
                        className="size-4 shrink-0"
                        checked={Boolean(value)}
                        onCheckedChange={(checked) => {
                          const next = Boolean(checked);
                          if (next && checkboxDialogColumnId === key && onCheckboxDialogRequest) {
                            onCheckboxDialogRequest(row, rowIndex);
                            return;
                          }
                          updateCell(rowIndex, key, next);
                        }}
                      />
                      {Boolean(value) && checkboxDialogColumnId === key && onCheckboxDialogRequest && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-primary"
                          title="Configure"
                          onClick={() => onCheckboxDialogRequest(row, rowIndex)}
                        >
                          <Settings2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  )}

                  {!enableSelection && isLastCell && renderRemoveButton(rowIndex)}
                </div>
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}

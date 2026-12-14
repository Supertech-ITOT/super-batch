"use client";

import { Input } from "@/common/components/ui/input";
import { TableCell, TableRow } from "@/common/components/ui/table";
import { ColumnDef } from "@tanstack/react-table";
import SearchableSelect from "../form/searchable-select";

interface DataTableInlineAddProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  rows: TData[];
  onChange: (rows: TData[]) => void;
  enableSelection?: boolean;
}

export default function DataTableInlineAdd<TData, TValue>({
  columns,
  rows,
  onChange,
  enableSelection = false,
}: DataTableInlineAddProps<TData, TValue>) {
  const updateCell = (rowIndex: number, key: string, value: unknown) => {
    onChange(rows.map((row, index) => (index === rowIndex ? ({ ...row, [key]: value } as TData) : row)));
  };

  return (
    <>
      {rows.map((row, rowIndex) => (
        <TableRow key={`new-${rowIndex}`} className="h-12">
          {enableSelection && <TableCell className="w-10 min-w-10 p-0" />}

          {columns.map((column, cellIndex) => {
            const key = "accessorKey" in column ? String(column.accessorKey) : "";

            const value = key ? (row as Record<string, unknown>)[key] : undefined;

            const meta = column.meta;

            return (
              <TableCell key={key || cellIndex}>
                {meta?.inlineEditor === "text" && (
                  <Input
                    value={String(value ?? "")}
                    onChange={(e) => updateCell(rowIndex, key, e.target.value)}
                    placeholder="Enter value"
                    className="h-8"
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
                    className="h-8"
                  />
                )}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
}

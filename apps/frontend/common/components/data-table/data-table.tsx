"use client";

import {
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableCell } from "@/common/components/ui/table";
import { DataTableProps } from "./types";
import DataTableEmpty from "./data-table-empty";
import DataTablePagination from "./data-table-pagination";
import { useEffect, useMemo, useRef, useState } from "react";
import DataTableRow from "./data-table-row";
import DataTableInlineAdd from "./data-table-inline-add";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { RowSelectionState } from "@tanstack/react-table";
import { getSelectionColumn } from "./data-table-selection";
import DataTableEditableRow from "./data-table-editable-row";

export function DataTable<TData, TValue>({
  columns,
  onRowClick,
  isRowSelected,
  data,
  pageSize = 10,
  toolbar,
  emptyMessage = "No data available.",
  className,
  rowClassName = "h-12",
  tableClassName = "min-h-125",
  contextMenu,
  serverPagination,
  showPagination = true,
  compact = false,
  showEmptyRows = true,
  fitContent = false,
  enableInlineAdd = false,
  enableSelection = false,
  onSelectionChange,
  enableDelete = false,
  onDeleteSelected,
  isDeleting = false,
  createEmptyRow,
  onSaveNewRows,
  enableInlineEdit = false,
  onUpdateRows,
  isUpdating = false,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize });
  const [newRows, setNewRows] = useState<TData[]>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const handleAddRow = () => {
    if (!createEmptyRow) return;
    setNewRows((prev) => [...prev, createEmptyRow()]);
  };

  // Inside DataTable component

  const handleSaveRows = async () => {
    if (!newRows.length || !onSaveNewRows) return;

    const requiredColumns = columns.filter((column) => column.meta?.required);

    for (const row of newRows) {
      for (const column of requiredColumns) {
        if (!("accessorKey" in column)) continue;

        const key = String(column.accessorKey);
        const value = (row as Record<string, unknown>)[key];

        if (value === undefined || value === null || value === "" || value === 0) {
          toast.error(column.meta?.error ?? `${key} is required`);
          return;
        }
      }
    }

    try {
      await onSaveNewRows(newRows);
      setNewRows([]);
    } catch {
      toast.error("Failed to save rows.");
    }
  };

  const handleDeleteSelected = async () => {
    const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);
    if (!selectedRows.length || !onDeleteSelected) return;
    await onDeleteSelected(selectedRows);
    setRowSelection({});
  };

  const showSelection = enableSelection || enableDelete;

  const tableColumns = [...(showSelection ? [getSelectionColumn<TData>()] : []), ...columns];
  const [modifiedRows, setModifiedRows] = useState<Record<number, TData>>({});
  const editableData = useMemo(() => data.map((row, index) => modifiedRows[index] ?? row), [data, modifiedRows]);

  const table = useReactTable({
    data: enableInlineEdit ? editableData : data,
    columns: tableColumns,
    state: {
      columnFilters,
      sorting,
      pagination: serverPagination ? { pageIndex: serverPagination.pageIndex, pageSize } : pagination,
      rowSelection,
    },
    onColumnFiltersChange: setColumnFilters,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: showSelection,
    defaultColumn: {
      enableSorting: false,
    },
    onPaginationChange: serverPagination
      ? (updater) => {
          const currentPagination = {
            pageIndex: serverPagination.pageIndex,
            pageSize,
          };

          const nextPagination = typeof updater === "function" ? updater(currentPagination) : updater;

          serverPagination.onPageChange(nextPagination.pageIndex);
        }
      : setPagination,
    manualPagination: !!serverPagination,
    pageCount: serverPagination?.pageCount,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    ...(!serverPagination && {
      getPaginationRowModel: getPaginationRowModel(),
    }),
  });

  const previousSelectionRef = useRef<TData[]>([]);

  useEffect(() => {
    const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);

    const previousRows = previousSelectionRef.current;

    const hasChanged = selectedRows.length !== previousRows.length || selectedRows.some((row, index) => row !== previousRows[index]);

    if (hasChanged) {
      previousSelectionRef.current = selectedRows;
      onSelectionChange?.(selectedRows);
    }
  }, [rowSelection, data, onSelectionChange, table]);

  const rows = table.getRowModel().rows;
  const emptyRows = showEmptyRows ? Math.max(0, pageSize - rows.length) : 0;

  const handleCellChange = (rowIndex: number, key: string, value: unknown) => {
    setModifiedRows((previous) => {
      const currentRow = previous[rowIndex] ?? data[rowIndex];

      return {
        ...previous,
        [rowIndex]: {
          ...currentRow,
          [key]: value,
        },
      };
    });
  };

  const handleUpdateRows = async () => {
    const rowsToUpdate = Object.values(modifiedRows);

    if (!rowsToUpdate.length || !onUpdateRows) return;

    try {
      await onUpdateRows(rowsToUpdate);

      setModifiedRows({});
      toast.success("Rows updated successfully.");
    } catch {
      toast.error("Failed to update rows.");
    }
  };

  return (
    <div className={`flex flex-col gap-2 w-full min-w-0 ${fitContent ? "" : "h-full"} ${className ?? ""}`}>
      {toolbar?.(table)}
      {(enableInlineAdd || enableDelete || enableInlineEdit) && (
        <div className="flex justify-end gap-2">
          {enableInlineAdd && (
            <>
              <Button variant="outline" onClick={handleAddRow} className="w-24">
                Add Row
              </Button>

              <Button onClick={handleSaveRows} disabled={!newRows.length} className="w-24">
                Save
              </Button>
            </>
          )}
          {enableInlineEdit && (
            <Button onClick={handleUpdateRows} disabled={!Object.keys(modifiedRows).length || isUpdating} className="w-28">
              {isUpdating ? "Updating..." : `Update (${Object.keys(modifiedRows).length})`}
            </Button>
          )}
          {enableDelete && (
            <Button
              variant="destructive"
              onClick={handleDeleteSelected}
              disabled={!table.getSelectedRowModel().rows.length || isDeleting}
              className="w-24 text-white"
            >
              {isDeleting ? "Deleting..." : `Delete (${table.getSelectedRowModel().rows.length})`}
            </Button>
          )}
        </div>
      )}
      <div className={`rounded-xl border overflow-hidden min-h-0 bg-card shadow-xs ${fitContent ? "" : "flex-1 h-full"}`}>
        <div className={`overflow-auto scrollbar-none ${fitContent ? "" : "h-full"} ${tableClassName}`}>
          <Table>
            <TableHeader className="sticky top-0 bg-primary">
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id} className="hover:bg-primary">
                  {group.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      style={{ width: header.getSize() }}
                      className={`border-r last:border-r-0 text-center text-white ${
                        compact ? "px-1.5 text-[10px] sm:px-2 sm:text-xs" : "px-2 text-xs sm:px-4 sm:text-sm"
                      }`}
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className="inline-flex items-center justify-center gap-1 w-full"
                          onClick={header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}

                          {{ asc: "↑", desc: "↓" }[header.column.getIsSorted() as string] ?? null}
                        </div>
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.length || newRows.length ? (
                <>
                  {rows.map((row) =>
                    enableInlineEdit ? (
                      <DataTableEditableRow
                        key={row.id}
                        row={row}
                        rowClassName={rowClassName}
                        contextMenu={contextMenu}
                        onClick={() => onRowClick?.(row.original)}
                        isSelected={isRowSelected?.(row.original)}
                        compact={compact}
                        onCellChange={(originalRow, key, value) => handleCellChange(row.index, key, value)}
                      />
                    ) : (
                      <DataTableRow
                        key={row.id}
                        row={row}
                        rowClassName={rowClassName}
                        contextMenu={contextMenu}
                        onClick={() => onRowClick?.(row.original)}
                        isSelected={isRowSelected?.(row.original)}
                        compact={compact}
                      />
                    ),
                  )}
                  {enableInlineAdd && (
                    <DataTableInlineAdd<TData, TValue> columns={columns} rows={newRows} onChange={setNewRows} enableSelection={enableSelection} />
                  )}

                  {Array.from({ length: emptyRows }).map((_, index) => {
                    const emptyRowClass = typeof rowClassName === "function" ? rowClassName(undefined) : rowClassName;

                    return (
                      <TableRow key={`empty-${index}`} className={emptyRowClass}>
                        {tableColumns.map((_, cellIndex) => (
                          <TableCell
                            key={cellIndex}
                            className={`border-r last:border-r-0 ${
                              compact ? "px-1.5 py-1 text-[10px] sm:px-2 sm:py-1.5 sm:text-xs" : "px-2 py-2 text-xs sm:px-4 sm:py-2 sm:text-sm"
                            }`}
                          >
                            &nbsp;
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })}
                </>
              ) : (
                <DataTableEmpty colSpan={tableColumns.length} message={emptyMessage} compact={compact} />
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      {showPagination && <DataTablePagination table={table} serverPagination={serverPagination} compact={compact} />}
    </div>
  );
}

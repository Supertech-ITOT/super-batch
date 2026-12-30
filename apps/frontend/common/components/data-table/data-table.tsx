"use client";

import { flexRender } from "@tanstack/react-table";
import { Table, TableHead, TableHeader, TableRow } from "../ui/table";
import { useEffect, useMemo, useRef, useState } from "react";
import { DataTableProps } from "./types";
import { useDataTable } from "./hooks/use-data-table";
import { useDataTableActions } from "./hooks/use-data-table-actions";
import DataTablePagination from "./data-table-pagination";
import DataTableBody from "./data-table-body";
import DataTableToolbarActions from "./data-table-toolbar-actions";
import DataTableConfigDialog from "./data-table-config-dialog";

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
  createValidationSchema,
  updateValidationSchema,
  checkboxDialog,
}: DataTableProps<TData, TValue>) {
  const [dialogTarget, setDialogTarget] = useState<{ mode: "edit" | "add"; rowIndex: number; row: TData } | null>(null);
  // CRUD operations
  const actions = useDataTableActions({
    data,
    columns,
    createEmptyRow,
    onSaveNewRows,
    onUpdateRows,
    onDeleteSelected,
    createValidationSchema,
    updateValidationSchema,
  });

  // TanStack table configuration
  const { table, rowSelection, setRowSelection, tableColumns } = useDataTable({
    columns,
    data: enableInlineEdit ? actions.editableData : data,
    pageSize,
    serverPagination,
    enableSelection,
    enableDelete,
  });

  // Selection callback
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

  const selectedRowsCount = table.getSelectedRowModel().rows.length;

  // TanStack Table merges default size (150) into columnDef, so inspect the original `columns` prop.
  const explicitSizeColumnIds = useMemo(() => {
    const ids = new Set<string>(
      columns.filter((col) => col.size !== undefined).map((col) => col.id ?? ("accessorKey" in col ? String(col.accessorKey) : "")),
    );
    if (enableSelection || enableDelete) {
      ids.add("select");
    }
    return ids;
  }, [columns, enableSelection, enableDelete]);

  return (
    <div className={`flex flex-col gap-2 w-full min-w-0 ${fitContent ? "" : "h-full"} ${className ?? ""}`}>
      {/* Custom Toolbar */}
      {toolbar?.(table)}

      {/* Table Actions */}
      <DataTableToolbarActions
        enableInlineAdd={enableInlineAdd}
        enableInlineEdit={enableInlineEdit}
        enableDelete={enableDelete}
        newRowsCount={actions.newRows.length}
        modifiedRowsCount={Object.keys(actions.modifiedRows).length}
        selectedRowsCount={selectedRowsCount}
        isSaving={actions.isSaving}
        isUpdating={isUpdating}
        isDeleting={isDeleting}
        onAddRow={actions.handleAddRow}
        onSaveRows={actions.handleSaveRows}
        onUpdateRows={actions.handleUpdateRows}
        onDeleteSelected={() => actions.handleDeleteSelected(table.getSelectedRowModel().rows.map((row) => row.original))}
      />

      {/* Table Container */}
      <div className={`rounded-xl border overflow-hidden min-h-0 min-w-0 bg-card shadow-xs ${fitContent ? "" : "flex-1 h-full"}`}>
        <div className={`overflow-auto ${fitContent ? "" : "h-full"} ${tableClassName} **:data-[slot=table-container]:overflow-visible`}>
          <Table className="w-full">
            <colgroup>
              {table.getAllLeafColumns().map((column) => {
                const isFixed = explicitSizeColumnIds.has(column.id);
                return (
                  <col
                    key={column.id}
                    style={
                      isFixed
                        ? {
                            width: column.getSize(),
                            minWidth: column.getSize(),
                            maxWidth: column.getSize(),
                          }
                        : undefined
                    }
                  />
                );
              })}
            </colgroup>
            {/* Table Header */}
            <TableHeader className="sticky top-0 z-10 bg-primary">
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id} className="hover:bg-primary">
                  {group.headers.map((header) => {
                    const isFixed = explicitSizeColumnIds.has(header.column.id);
                    return (
                      <TableHead
                        key={header.id}
                        style={
                          isFixed
                            ? {
                                width: header.getSize(),
                                minWidth: header.getSize(),
                                maxWidth: header.getSize(),
                              }
                            : undefined
                        }
                        className={`bg-primary border-r last:border-r-0 text-center text-white ${
                          header.column.id === "select"
                            ? "px-0 has-[[role=checkbox]]:pr-0"
                            : compact
                              ? "px-1.5 text-[10px] sm:px-2 sm:text-xs"
                              : "px-2 text-xs sm:px-4 sm:text-sm"
                        }`}
                      >
                        {header.isPlaceholder ? null : header.column.id === "select" ? (
                          <div className="flex w-full items-center justify-center">
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </div>
                        ) : (
                          <div
                            className="inline-flex items-center justify-center gap-1 w-full"
                            onClick={header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}

                            {{
                              asc: "↑",
                              desc: "↓",
                            }[header.column.getIsSorted() as string] ?? null}
                          </div>
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>

            {/* Table Body */}
            <DataTableBody<TData, TValue>
              rows={table.getRowModel().rows}
              columns={columns}
              newRows={actions.newRows}
              rowClassName={rowClassName}
              tableColumns={tableColumns}
              explicitSizeColumnIds={explicitSizeColumnIds}
              enableInlineAdd={enableInlineAdd}
              enableInlineEdit={enableInlineEdit}
              enableSelection={enableSelection}
              enableDelete={enableDelete}
              showEmptyRows={showEmptyRows}
              compact={compact}
              pageSize={pageSize}
              emptyMessage={emptyMessage}
              contextMenu={contextMenu}
              onRowClick={onRowClick}
              isRowSelected={isRowSelected}
              onNewRowsChange={actions.setNewRows}
              onCellChange={actions.handleCellChange}
              checkboxDialogColumnId={checkboxDialog?.columnId}
              onEditCheckboxDialogRequest={
                checkboxDialog ? (row, rowIndex) => setDialogTarget({ mode: "edit", rowIndex, row }) : undefined
              }
              onAddCheckboxDialogRequest={
                checkboxDialog ? (row, rowIndex) => setDialogTarget({ mode: "add", rowIndex, row }) : undefined
              }
            />
          </Table>
        </div>
      </div>

      {/* Pagination */}
      {showPagination && <DataTablePagination table={table} serverPagination={serverPagination} compact={compact} />}

      {/* Reusable Checkbox Configuration Dialog */}
      {checkboxDialog && (
        <DataTableConfigDialog
          open={dialogTarget !== null}
          config={checkboxDialog}
          initialValues={(dialogTarget?.row ?? {}) as Record<string, unknown>}
          onConfirm={(values) => {
            if (!dialogTarget) return;
            const updates = { ...values, [checkboxDialog.columnId]: true } as Partial<TData>;
            if (dialogTarget.mode === "edit") {
              actions.handleRowChange(dialogTarget.rowIndex, updates);
            } else {
              actions.handleNewRowChange(dialogTarget.rowIndex, updates);
            }
            setDialogTarget(null);
          }}
          onCancel={() => setDialogTarget(null)}
        />
      )}
    </div>
  );
}

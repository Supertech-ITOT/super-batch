"use client";

import { Row } from "@tanstack/react-table";

import { TableBody, TableCell, TableRow } from "../ui/table";

import DataTableRow from "./data-table-row";
import DataTableEditableRow from "./data-table-editable-row";
import DataTableInlineAdd from "./data-table-inline-add";
import DataTableEmpty from "./data-table-empty";

interface DataTableBodyProps<TData, TValue> {
  rows: Row<TData>[];
  columns: any[];
  newRows: TData[];
  rowClassName: string | ((row?: TData) => string);
  tableColumns: any[];
  explicitSizeColumnIds: Set<string>;

  enableInlineAdd?: boolean;
  enableInlineEdit?: boolean;
  enableSelection?: boolean;
  enableDelete?: boolean;
  showEmptyRows?: boolean;
  compact?: boolean;

  pageSize: number;
  emptyMessage: string;

  contextMenu?: any;
  onRowClick?: (row: TData) => void;
  isRowSelected?: (row: TData) => boolean;

  onNewRowsChange: (rows: TData[]) => void;
  onCellChange: (rowIndex: number, key: string, value: unknown) => void;
  checkboxDialogColumnId?: string;
  onEditCheckboxDialogRequest?: (row: TData, rowIndex: number) => void;
  onAddCheckboxDialogRequest?: (row: TData, rowIndex: number) => void;
}

export default function DataTableBody<TData, TValue>({
  rows,
  columns,
  newRows,
  rowClassName,
  tableColumns,
  explicitSizeColumnIds,

  enableInlineAdd,
  enableInlineEdit,
  enableSelection,
  enableDelete,
  showEmptyRows = true,
  compact = false,

  pageSize,
  emptyMessage,

  contextMenu,
  onRowClick,
  isRowSelected,

  onNewRowsChange,
  onCellChange,
  checkboxDialogColumnId,
  onEditCheckboxDialogRequest,
  onAddCheckboxDialogRequest,
}: DataTableBodyProps<TData, TValue>) {
  const emptyRows = showEmptyRows ? Math.max(0, pageSize - rows.length) : 0;

  return (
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
                explicitSizeColumnIds={explicitSizeColumnIds}
                onCellChange={(_, key, value) => onCellChange(row.index, key, value)}
                checkboxDialogColumnId={checkboxDialogColumnId}
                onCheckboxDialogRequest={onEditCheckboxDialogRequest}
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
                explicitSizeColumnIds={explicitSizeColumnIds}
              />
            ),
          )}

          {enableInlineAdd && (
            <DataTableInlineAdd<TData, TValue>
              columns={columns}
              rows={newRows}
              onChange={onNewRowsChange}
              enableSelection={Boolean(enableSelection || enableDelete)}
              checkboxDialogColumnId={checkboxDialogColumnId}
              onCheckboxDialogRequest={onAddCheckboxDialogRequest}
            />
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
  );
}


"use client";

import {
    ColumnFiltersState,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    RowSelectionState,
    SortingState,
    useReactTable,
} from "@tanstack/react-table";

import { useMemo, useState } from "react";
import { DataTableProps } from "../types";
import { getSelectionColumn } from "../data-table-selection";

export function useDataTable<TData, TValue>({
    columns,
    data,
    pageSize,
    serverPagination,
    enableSelection,
    enableDelete,
}: Pick<
    DataTableProps<TData, TValue>,
    | "columns"
    | "data"
    | "pageSize"
    | "serverPagination"
    | "enableSelection"
    | "enableDelete"
>) {

    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: pageSize ?? 10, });
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const showSelection = enableSelection || enableDelete;
    const tableColumns = useMemo(
        () => [
            ...(showSelection ? [getSelectionColumn<TData>()] : []),
            ...columns,
        ],
        [showSelection, columns]
    );

    const table = useReactTable({
        data,
        columns: tableColumns,
        state: {
            sorting,
            columnFilters,
            rowSelection,
            pagination: serverPagination
                ? {
                    pageIndex: serverPagination.pageIndex,
                    pageSize: pageSize ?? 10,
                }
                : pagination,
        },

        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: serverPagination
            ? (updater) => {
                const current = {
                    pageIndex: serverPagination.pageIndex,
                    pageSize: pageSize ?? 10,
                };

                const next = typeof updater === "function" ? updater(current) : updater;
                serverPagination.onPageChange(next.pageIndex);
            }
            : setPagination,

        enableRowSelection: showSelection,
        defaultColumn: { enableSorting: false },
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

    return { table, rowSelection, setRowSelection, showSelection, tableColumns, };
}

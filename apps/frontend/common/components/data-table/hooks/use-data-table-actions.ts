
"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { z } from "zod";
import { validateTableRow } from "../utils/data-table-validation";

interface UseDataTableActionsProps<TData> {
    data: TData[];
    columns: ColumnDef<TData, any>[];
    createEmptyRow?: () => TData;

    onSaveNewRows?: (rows: TData[]) => void | Promise<void>;
    onUpdateRows?: (rows: TData[]) => void | Promise<void>;
    onDeleteSelected?: (rows: TData[]) => void | Promise<void>;

    createValidationSchema?: z.ZodType;
    updateValidationSchema?: z.ZodType;
}

export function useDataTableActions<TData>({
    data,
    columns,
    createEmptyRow,
    onSaveNewRows,
    onUpdateRows,
    onDeleteSelected,
    createValidationSchema,
    updateValidationSchema,
}: UseDataTableActionsProps<TData>) {

    const [newRows, setNewRows] = useState<TData[]>([]);
    const [modifiedRows, setModifiedRows] = useState<Record<number, TData>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const handleAddRow = () => {
        if (!createEmptyRow) return;

        setNewRows((prev) => [...prev, createEmptyRow()]);
    };

    // CREATE VALIDATION
    const handleSaveRows = async () => {
        if (!newRows.length || !onSaveNewRows || isSaving) return;

        if (createValidationSchema) {
            for (const row of newRows) {
                const result = validateTableRow(createValidationSchema, row);

                if (!result.success) {
                    toast.error(Object.values(result.errors)[0]);
                    return;
                }
            }
        }

        try {
            setIsSaving(true);
            await onSaveNewRows(newRows);
            setNewRows([]);
        } catch {
            toast.error("Failed to save rows.");
        } finally {
            setIsSaving(false);
        }
    };

    // UPDATE CELL
    const handleCellChange = (
        rowIndex: number,
        key: string,
        value: unknown
    ) => {
        setModifiedRows((previous) => {
            const currentRow = previous[rowIndex] ?? data[rowIndex];

            if (!currentRow) return previous;

            return {
                ...previous,
                [rowIndex]: {
                    ...currentRow,
                    [key]: value,
                },
            };
        });
    };

    // UPDATE MULTIPLE FIELDS ON EXISTING ROW
    const handleRowChange = (rowIndex: number, updates: Partial<TData>) => {
        setModifiedRows((previous) => {
            const currentRow = previous[rowIndex] ?? data[rowIndex];

            if (!currentRow) return previous;

            return {
                ...previous,
                [rowIndex]: {
                    ...currentRow,
                    ...updates,
                },
            };
        });
    };

    // UPDATE MULTIPLE FIELDS ON NEW INLINE ROW
    const handleNewRowChange = (rowIndex: number, updates: Partial<TData>) => {
        setNewRows((previous) =>
            previous.map((row, index) => (index === rowIndex ? { ...row, ...updates } : row))
        );
    };

    // UPDATE VALIDATION
    const handleUpdateRows = async () => {
        const rowsToUpdate = Object.values(modifiedRows);

        if (!rowsToUpdate.length || !onUpdateRows || isUpdating) return;

        if (updateValidationSchema) {
            for (const row of rowsToUpdate) {
                const result = validateTableRow(updateValidationSchema, row);

                if (!result.success) {
                    toast.error(Object.values(result.errors)[0]);
                    return;
                }
            }
        }

        try {
            setIsUpdating(true);
            await onUpdateRows(rowsToUpdate);
            setModifiedRows({});
        } catch {
            toast.error("Failed to update rows.");
        } finally {
            setIsUpdating(false);
        }
    };

    // DELETE
    const handleDeleteSelected = async (selectedRows: TData[]) => {
        if (!selectedRows.length || !onDeleteSelected) return;

        try {
            await onDeleteSelected(selectedRows);
        } catch {
            toast.error("Failed to delete rows.");
        }
    };

    const editableData = useMemo(() => {
        const hasModifications = Object.keys(modifiedRows).length > 0;
        if (!hasModifications) return data;
        return data.map((row, index) => modifiedRows[index] ?? row);
    }, [data, modifiedRows]);

    return {
        newRows,
        setNewRows,

        modifiedRows,
        editableData,

        isSaving,
        isUpdating,

        handleAddRow,
        handleSaveRows,
        handleCellChange,
        handleRowChange,
        handleNewRowChange,
        handleUpdateRows,
        handleDeleteSelected,
    };
}

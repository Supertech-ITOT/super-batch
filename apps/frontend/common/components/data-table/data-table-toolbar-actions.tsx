"use client";

import { Loader2 } from "lucide-react";
import { Button } from "../ui/button";

interface DataTableToolbarActionsProps {
  enableInlineAdd?: boolean;
  enableInlineEdit?: boolean;
  enableDelete?: boolean;

  newRowsCount: number;
  modifiedRowsCount: number;
  selectedRowsCount: number;

  isSaving?: boolean;
  isUpdating?: boolean;
  isDeleting?: boolean;

  onAddRow: () => void;
  onSaveRows: () => void;
  onUpdateRows: () => void;
  onDeleteSelected: () => void;
}

export default function DataTableToolbarActions({
  enableInlineAdd,
  enableInlineEdit,
  enableDelete,

  newRowsCount,
  modifiedRowsCount,
  selectedRowsCount,

  isSaving,
  isUpdating,
  isDeleting,

  onAddRow,
  onSaveRows,
  onUpdateRows,
  onDeleteSelected,
}: DataTableToolbarActionsProps) {
  if (!enableInlineAdd && !enableInlineEdit && !enableDelete) {
    return null;
  }

  return (
    <div className="flex justify-end gap-2">
      {enableInlineAdd && (
        <>
          <Button variant="outline" onClick={onAddRow} className="w-24 ">
            Add Row
          </Button>

          <Button onClick={onSaveRows} disabled={!newRowsCount || isSaving} className="w-24 text-white">
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : "Save"}
          </Button>
        </>
      )}

      {enableInlineEdit && (
        <Button onClick={onUpdateRows} disabled={!modifiedRowsCount || isUpdating} className="w-28 text-white">
          {isUpdating ? <Loader2 className="size-4 animate-spin" /> : modifiedRowsCount > 0 ? `Update (${modifiedRowsCount})` : "Update"}
        </Button>
      )}

      {enableDelete && (
        <Button variant="destructive" onClick={onDeleteSelected} disabled={!selectedRowsCount || isDeleting} className="w-24 text-white">
          {isDeleting ? <Loader2 className="size-4 animate-spin" /> : selectedRowsCount > 0 ? `Delete (${selectedRowsCount})` : "Delete"}
        </Button>
      )}
    </div>
  );
}

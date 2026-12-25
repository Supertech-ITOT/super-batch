"use client";

import { Check, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useIsMobile } from "@/common/hooks/use-mobile";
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
  const isMobile = useIsMobile(640);

  if (!enableInlineAdd && !enableInlineEdit && !enableDelete) {
    return null;
  }

  if (isMobile) {
    return (
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {enableInlineAdd && (
          <>
            <Button variant="outline" size="icon" onClick={onAddRow} title="Add Row" aria-label="Add Row" className="size-9">
              <Plus className="size-4" />
            </Button>

            <Button
              size="icon"
              onClick={onSaveRows}
              disabled={!newRowsCount || isSaving}
              title="Save"
              aria-label="Save"
              className="size-9 text-white"
            >
              {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            </Button>
          </>
        )}

        {enableInlineEdit && (
          <Button
            size="icon"
            onClick={onUpdateRows}
            disabled={!modifiedRowsCount || isUpdating}
            title={modifiedRowsCount > 0 ? `Update (${modifiedRowsCount})` : "Update"}
            aria-label="Update"
            className="relative size-9 text-white"
          >
            {isUpdating ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            {modifiedRowsCount > 0 && !isUpdating && (
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-foreground text-[9px] font-bold text-background">
                {modifiedRowsCount}
              </span>
            )}
          </Button>
        )}

        {enableDelete && (
          <Button
            variant="destructive"
            size="icon"
            onClick={onDeleteSelected}
            disabled={!selectedRowsCount || isDeleting}
            title={selectedRowsCount > 0 ? `Delete (${selectedRowsCount})` : "Delete"}
            aria-label="Delete"
            className="relative size-9 text-white"
          >
            {isDeleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            {selectedRowsCount > 0 && !isDeleting && (
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-foreground text-[9px] font-bold text-background">
                {selectedRowsCount}
              </span>
            )}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex justify-end gap-2">
      {enableInlineAdd && (
        <>
          <Button variant="outline" onClick={onAddRow} className="w-24">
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

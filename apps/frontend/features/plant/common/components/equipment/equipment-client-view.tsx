"use client";

import { useState } from "react";
import { FolderTree } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/common/components/ui/dialog";
import EquipmentTableView from "./equipment-table-view";
import EquipmentTreeView from "./equipment-tree-view";

export default function EquipmentClientView() {
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<number | undefined>();
  const [selectedControlModuleId, setSelectedControlModuleId] = useState<number | undefined>();
  const [treeDialogOpen, setTreeDialogOpen] = useState(false);

  const handleEquipmentSelect = (equipment: { id: number }) => {
    setSelectedControlModuleId(undefined);
    setSelectedEquipmentId(equipment.id);
    setTreeDialogOpen(false);
  };

  const handleControlModuleSelect = (controlModule: { id: number }) => {
    setSelectedEquipmentId(undefined);
    setSelectedControlModuleId(controlModule.id);
    setTreeDialogOpen(false);
  };

  return (
    <div className="relative flex flex-1 flex-row gap-2 pb-0 sm:pb-14 lg:min-h-0 lg:overflow-hidden lg:pb-0">
      {/* Details / Table */}
      <div className="flex min-w-0 flex-1 rounded-2xl border bg-card p-2 sm:p-4 lg:h-full lg:min-h-0 lg:overflow-hidden lg:p-6">
        <EquipmentTableView equipmentId={selectedEquipmentId} controlModuleId={selectedControlModuleId} />
      </div>

      {/* Desktop Tree */}
      <div className="hidden overflow-hidden rounded-2xl border bg-card p-1 sm:p-2 lg:flex lg:h-full lg:min-h-0 lg:w-66 lg:shrink-0">
        <EquipmentTreeView onEquipmentSelect={handleEquipmentSelect} onControlModuleSelect={handleControlModuleSelect} />
      </div>

      {/* Mobile Floating Tree Trigger */}
      <Button
        type="button"
        size="icon"
        onClick={() => setTreeDialogOpen(true)}
        aria-label="Open equipment tree"
        title="Equipment Tree"
        className="fixed bottom-20 right-4 z-40 size-12 rounded-full bg-primary text-white shadow-lg hover:bg-primary/90 lg:hidden"
      >
        <FolderTree className="size-5" />
      </Button>

      {/* Mobile Tree Dialog */}
      <Dialog open={treeDialogOpen} onOpenChange={setTreeDialogOpen}>
        <DialogContent className="top-[calc(50%+1rem)] flex h-[72dvh] max-h-[calc(100dvh-5rem)] w-[92vw] max-w-md flex-col p-3 lg:hidden">
          <DialogHeader className="shrink-0 px-1">
            <DialogTitle className="text-base">Equipment Tree</DialogTitle>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-hidden">
            <EquipmentTreeView onEquipmentSelect={handleEquipmentSelect} onControlModuleSelect={handleControlModuleSelect} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

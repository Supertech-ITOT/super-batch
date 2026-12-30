"use client";

import AddControlModuleDialog from "./add-control-module-dialog";
import AddTagDialog from "./add-tag-dialog";
import DeleteEquipmentNodeDialog from "./delete-equipment-node-dialog";
import { EquipmentHierarchyResponse } from "../../types/equipment-hierarchy-types";

export type EquipmentTreeDialogState = {
  action: "addControlModule" | "addTag" | "delete" | null;
  node: EquipmentHierarchyResponse | null;
};

type Props = {
  dialog: EquipmentTreeDialogState;
  onClose: () => void;
};

export default function EquipmentTreeDialogs({ dialog, onClose }: Props) {
  if (!dialog.action || !dialog.node) {
    return null;
  }

  return (
    <>
      {dialog.action === "addControlModule" && (
        <AddControlModuleDialog
          open
          equipmentId={dialog.node.type === "equipment" ? dialog.node.id : 0}
          equipmentName={dialog.node.name}
          onClose={onClose}
        />
      )}

      {dialog.action === "addTag" && (
        <AddTagDialog
          open
          controlModuleId={dialog.node.type === "controlModule" ? dialog.node.id : 0}
          controlModuleName={dialog.node.name}
          onClose={onClose}
        />
      )}

      {dialog.action === "delete" && (
        <DeleteEquipmentNodeDialog
          open
          node={dialog.node}
          onClose={onClose}
        />
      )}
    </>
  );
}

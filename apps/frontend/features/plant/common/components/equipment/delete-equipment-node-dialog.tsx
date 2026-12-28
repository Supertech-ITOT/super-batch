"use client";

import { toast } from "sonner";
import ConfirmDialog from "@/common/components/form/confirm-dialog";
import { showApiError } from "@/common/lib/show-api-error";
import { useDeleteEquipment } from "@/features/plant/equipment/hooks/use-equipment";
import { useDeleteControlModule } from "@/features/plant/control-module/hooks/control-module";
import { useDeleteTag } from "@/features/plant/tag/hooks/use-tag";
import { EquipmentHierarchyResponse } from "../../types/equipment-hierarchy-types";

type Props = {
  open: boolean;
  node: EquipmentHierarchyResponse | null;
  onClose: () => void;
};

export default function DeleteEquipmentNodeDialog({ open, node, onClose }: Props) {
  const { mutateAsync: deleteEquipment, isPending: isDeletingEquipment } = useDeleteEquipment();
  const { mutateAsync: deleteControlModule, isPending: isDeletingControlModule } = useDeleteControlModule();
  const { mutateAsync: deleteTag, isPending: isDeletingTag } = useDeleteTag();

  const isDeleting = isDeletingEquipment || isDeletingControlModule || isDeletingTag;

  const handleConfirm = async () => {
    if (!node) return;
    try {
      let res;
      if (node.type === "equipment") {
        res = await deleteEquipment({ id: node.id });
      } else if (node.type === "controlModule") {
        res = await deleteControlModule({ id: node.id });
      } else {
        res = await deleteTag({ id: node.id });
      }
      toast.success(res?.message ?? `${node.name} deleted successfully.`);
      onClose();
    } catch (error) {
      showApiError(error);
    }
  };

  const label =
    node?.type === "equipment"
      ? "Equipment"
      : node?.type === "controlModule"
        ? "Control Module"
        : "Tag";

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      loading={isDeleting}
      dialogVariant="destructive"
      title={`Delete ${label}`}
      description={`Are you sure you want to delete "${node?.name ?? ""}"? This action cannot be undone.`}
      confirmText="Delete"
    />
  );
}

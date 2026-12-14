"use client";

import { Server } from "lucide-react";
import { toast } from "sonner";
import { showApiError } from "@/common/lib/show-api-error";
import ConfirmDialog from "@/common/components/form/confirm-dialog";
import { useDeleteOpcUaServerConfig } from "../hooks/use-opcua";

type Props = {
  open: boolean;
  onClose: () => void;
  serverConfigId?: number;
};

export default function DeleteOpcUaServerConfigDialog({ open, onClose, serverConfigId }: Props) {
  const { mutateAsync: deleteServerConfig, isPending: deleteServerConfigIsPending } = useDeleteOpcUaServerConfig();

  const handleDelete = async () => {
    if (!serverConfigId) return;

    try {
      const res = await deleteServerConfig({ id: serverConfigId });

      toast.success(res.message ?? "OPC UA server configuration deleted successfully.");
      onClose();
    } catch (error) {
      showApiError(error);
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleDelete}
      loading={deleteServerConfigIsPending}
      icon={Server}
      dialogVariant="destructive"
      title="Delete OPC UA Server Configuration"
      description="Are you sure you want to delete this OPC UA server configuration? This action cannot be undone."
      confirmText="Delete"
    />
  );
}

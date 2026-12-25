"use client";

import { useGetOpcUaServerConfigs, useGetOpcUaServerStatuses } from "../hooks/use-opcua";
import OpcUaServerConfigSkeleton from "./opcua-skeleton";
import FeedbackState from "@/common/components/feedback-state";
import { Plus, Server } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Separator } from "@/common/components/ui/separator";
import OpcUaServerConfigCard from "./opcua-card";
import { useMemo, useState } from "react";
import CreateOpcUaServerConfigDialog from "./create-opcua-dialog";
import UpdateOpcUaServerConfigDialog from "./update-opcua-dialog";
import DeleteOpcUaServerConfigDialog from "./delete-opcua-dialog";

type OpcUAServerConfigAction = "create" | "edit" | "delete";
export type OpcUaServerConfigDialogState = {
  open: Boolean;
  action: OpcUAServerConfigAction | null;
  serverConfigId: number | null;
};
export default function OpcUAServerConfigView() {
  const [dialog, setDialog] = useState<OpcUaServerConfigDialogState>({
    open: false,
    action: null,
    serverConfigId: null,
  });
  const closeDialog = () => {
    setDialog({
      open: false,
      action: null,
      serverConfigId: null,
    });
  };
  const { data: servers, isLoading: serversIsLoading, isError: serversIsError } = useGetOpcUaServerConfigs();
  const serverIds = useMemo(() => servers?.map((server) => server.id) ?? [], [servers]);
  const { data: statusMap } = useGetOpcUaServerStatuses(serverIds);
  const loading = serversIsLoading;
  const error = serversIsError;

  if (error) {
    return <FeedbackState variant="error" />;
  }

  return (
    <div className="flex flex-col rounded-2xl border shadow bg-card p-2 sm:p-4 flex-1">
      {/*Header*/}
      <div className="flex justify-between flex-wrap gap-2">
        <div className="flex gap-3">
          <div className="size-28 flex items-center justify-center border rounded-2xl shadow shrink-0">
            <Server className="size-16 text-primary" />
          </div>
          <div className="flex flex-col">
            <h1 className="font-bold text-xl uppercase tracking-wider text-primary">OPC UA Server Configuration</h1>
            <p className="text-sm text-muted-foreground">Create and manage OPCUA server connections.authentication and security Configuration</p>
          </div>
        </div>
        <Button
          className="ml-auto text-white h-8 sm:h-10"
          onClick={() =>
            setDialog({
              open: true,
              action: "create",
              serverConfigId: null,
            })
          }
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Server
        </Button>
      </div>

      <Separator className="my-3" />

      {/*Server cards*/}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 mx-auto ">
          {Array.from({ length: 6 }).map((_, index) => (
            <OpcUaServerConfigSkeleton key={index} />
          ))}
        </div>
      ) : !servers || servers.length === 0 ? (
        <FeedbackState variant="empty" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 mx-auto">
          {servers.map((server) => (
            <OpcUaServerConfigCard
              key={server.id}
              server={server}
              connected={statusMap?.[server.id]}
              setDialog={setDialog}
            />
          ))}
        </div>
      )}

      <>
        {dialog.action === "create" && <CreateOpcUaServerConfigDialog open={true} onClose={closeDialog} />}
        {dialog.action === "edit" && dialog.serverConfigId != null && (
          <UpdateOpcUaServerConfigDialog open={true} onClose={closeDialog} id={dialog.serverConfigId} />
        )}
        {dialog.action === "delete" && (
          <DeleteOpcUaServerConfigDialog open={true} onClose={closeDialog} serverConfigId={dialog.serverConfigId ?? undefined} />
        )}
      </>
    </div>
  );
}

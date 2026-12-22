"use client";

import { useState } from "react";
import { FolderSearch } from "lucide-react";
import { Input } from "@/common/components/ui/input";
import { Button } from "@/common/components/ui/button";
import OpcUaBrowseDialog from "./opcua-browse-dialog";
import { UseBrowseNodesHook } from "./opcua-browse.utils";

interface OpcUaNodePickerProps {
  serverConfigId?: number;
  value: string;
  onChange: (nodeId: string) => void;
  useBrowseNodes: UseBrowseNodesHook;
  disabledMessage?: string;
  onDone?: () => void;
}

export default function OpcUaNodePicker({
  serverConfigId,
  value,
  onChange,
  useBrowseNodes,
  disabledMessage = "Please select an OPC UA server first.",
  onDone,
}: OpcUaNodePickerProps) {
  const [open, setOpen] = useState(false);
  const hasServer = Boolean(serverConfigId && serverConfigId > 0);

  return (
    <div className="flex items-center gap-1" onClick={(event) => event.stopPropagation()}>
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Select or enter node ID"
        className="h-8 font-mono text-xs"
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === "Escape") {
            event.stopPropagation();
            onDone?.();
          }
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setOpen(true)}
        title={hasServer ? "Browse OPC UA nodes" : disabledMessage}
        aria-label="Browse OPC UA nodes"
        className="h-8 w-8 shrink-0"
      >
        <FolderSearch className="h-4 w-4" />
      </Button>

      <OpcUaBrowseDialog
        open={open}
        onOpenChange={setOpen}
        serverConfigId={serverConfigId}
        useBrowseNodes={useBrowseNodes}
        disabledMessage={disabledMessage}
        onSelect={(node) => {
          onChange(node.nodeId);
          onDone?.();
        }}
      />
    </div>
  );
}

"use client";

import { useCallback, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/common/components/ui/dialog";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import OpcUaTreeNode from "./opcua-tree-node";
import {
  BrowseTreeNode,
  createNodeSelectionStore,
  dedupeNodesById,
  getNodeKey,
  isVariableNode,
  UseBrowseNodesHook,
} from "./opcua-browse.utils";

interface OpcUaBrowseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serverConfigId?: number;
  useBrowseNodes: UseBrowseNodesHook;
  onSelect: (node: BrowseTreeNode) => void;
  disabledMessage?: string;
  title?: string;
  description?: string;
  allowNonVariableSelection?: boolean;
}

export default function OpcUaBrowseDialog({
  open,
  onOpenChange,
  serverConfigId,
  useBrowseNodes,
  onSelect,
  disabledMessage = "Please select an OPC UA server first.",
  title = "Browse OPC UA Nodes",
  description = "Expand folders to locate and select a Variable tag node.",
  allowNonVariableSelection = false,
}: OpcUaBrowseDialogProps) {
  const [selectedNode, setSelectedNode] = useState<BrowseTreeNode | null>(null);
  const [selectionStore] = useState(() => createNodeSelectionStore());
  const validServerId = serverConfigId && serverConfigId > 0 ? serverConfigId : undefined;

  const { data: rootNodes, isLoading, isError } = useBrowseNodes(validServerId, undefined, open && Boolean(validServerId));

  const uniqueRootNodes = useMemo(() => (rootNodes?.length ? dedupeNodesById(rootNodes) : []), [rootNodes]);
  const canConfirm = Boolean(selectedNode && (allowNonVariableSelection || isVariableNode(selectedNode)));

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setSelectedNode(null);
        selectionStore.setSelectedId(undefined);
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange, selectionStore],
  );

  const handleNodeClick = useCallback(
    (node: BrowseTreeNode) => {
      selectionStore.setSelectedId(node.nodeId);
      setSelectedNode(node);
    },
    [selectionStore],
  );

  const handleDoubleClick = useCallback(
    (node: BrowseTreeNode) => {
      if (allowNonVariableSelection || isVariableNode(node)) {
        onSelect(node);
        setSelectedNode(null);
        selectionStore.setSelectedId(undefined);
        onOpenChange(false);
      }
    },
    [allowNonVariableSelection, onSelect, onOpenChange, selectionStore],
  );

  const handleConfirm = useCallback(() => {
    if (!selectedNode || !canConfirm) return;
    onSelect(selectedNode);
    setSelectedNode(null);
    selectionStore.setSelectedId(undefined);
    onOpenChange(false);
  }, [selectedNode, canConfirm, onSelect, onOpenChange, selectionStore]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl" onClick={(event) => event.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="h-80 overflow-y-auto rounded-lg border bg-background p-2">
          {!validServerId ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{disabledMessage}</div>
          ) : isLoading ? (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading nodes...
            </div>
          ) : isError ? (
            <div className="flex h-full items-center justify-center text-sm text-destructive">
              Failed to browse OPC UA server. Make sure the server is connected.
            </div>
          ) : uniqueRootNodes.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No nodes found.</div>
          ) : (
            <div className="space-y-0.5">
              {uniqueRootNodes.map((node, index) => {
                const nodeKey = getNodeKey(node, "root", index);
                return (
                  <OpcUaTreeNode
                    key={nodeKey}
                    node={node}
                    nodeKey={nodeKey}
                    serverConfigId={validServerId}
                    level={0}
                    selectionStore={selectionStore}
                    useBrowseNodes={useBrowseNodes}
                    onNodeClick={handleNodeClick}
                    onNodeDoubleClick={handleDoubleClick}
                  />
                );
              })}
            </div>
          )}
        </div>

        {selectedNode && (
          <div className="rounded-md border bg-muted/40 px-3 py-2 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-foreground truncate">{selectedNode.browseName}</span>
              <Badge variant="outline" className="text-[10px]">
                {selectedNode.nodeClass}
              </Badge>
            </div>
            <p className="font-mono text-muted-foreground break-all">{selectedNode.nodeId}</p>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" className="text-white" disabled={!canConfirm} onClick={handleConfirm}>
            Select Tag
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

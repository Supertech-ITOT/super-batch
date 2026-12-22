"use client";

import { memo, useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { ChevronDown, ChevronRight, Folder, FolderOpen, Loader2, Tag } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";
import { BrowseTreeNode, dedupeNodesById, getNodeKey, isVariableNode, NodeSelectionStore, UseBrowseNodesHook } from "./opcua-browse.utils";

interface OpcUaTreeNodeProps {
  node: BrowseTreeNode;
  nodeKey: string;
  serverConfigId: number;
  level: number;
  selectionStore: NodeSelectionStore;
  useBrowseNodes: UseBrowseNodesHook;
  onNodeClick: (node: BrowseTreeNode) => void;
  onNodeDoubleClick: (node: BrowseTreeNode) => void;
}

interface OpcUaTreeChildrenProps {
  parentNode: BrowseTreeNode;
  parentKey: string;
  serverConfigId: number;
  level: number;
  selectionStore: NodeSelectionStore;
  useBrowseNodes: UseBrowseNodesHook;
  onNodeClick: (node: BrowseTreeNode) => void;
  onNodeDoubleClick: (node: BrowseTreeNode) => void;
}

// Only mounts when a folder is expanded, so collapsed & leaf nodes create zero query observers.
const OpcUaTreeChildren = memo(function OpcUaTreeChildren({
  parentNode,
  parentKey,
  serverConfigId,
  level,
  selectionStore,
  useBrowseNodes,
  onNodeClick,
  onNodeDoubleClick,
}: OpcUaTreeChildrenProps) {
  const hasInlineChildren = Boolean(parentNode.children && parentNode.children.length > 0);
  const { data: fetchedChildren, isLoading, isError } = useBrowseNodes(serverConfigId, parentNode.nodeId, !hasInlineChildren);

  const children = useMemo(
    () => dedupeNodesById(hasInlineChildren ? parentNode.children! : (fetchedChildren ?? [])),
    [hasInlineChildren, parentNode.children, fetchedChildren],
  );

  if (isLoading && !hasInlineChildren) {
    return (
      <div style={{ paddingLeft: `${level * 16 + 28}px` }} className="flex items-center gap-1.5 py-1 text-xs text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" />
        Loading...
      </div>
    );
  }

  if (isError) {
    return (
      <p style={{ paddingLeft: `${level * 16 + 28}px` }} className="py-1 text-xs text-destructive">
        Failed to load child nodes.
      </p>
    );
  }

  if (children.length === 0) {
    return (
      <p style={{ paddingLeft: `${level * 16 + 28}px` }} className="py-1 text-xs text-muted-foreground">
        No child nodes
      </p>
    );
  }

  return (
    <>
      {children.map((child, index) => {
        const childKey = getNodeKey(child, parentKey, index);
        return (
          <OpcUaTreeNode
            key={childKey}
            node={child}
            nodeKey={childKey}
            serverConfigId={serverConfigId}
            level={level}
            selectionStore={selectionStore}
            useBrowseNodes={useBrowseNodes}
            onNodeClick={onNodeClick}
            onNodeDoubleClick={onNodeDoubleClick}
          />
        );
      })}
    </>
  );
});

const OpcUaTreeNode = memo(function OpcUaTreeNode({
  node,
  nodeKey,
  serverConfigId,
  level,
  selectionStore,
  useBrowseNodes,
  onNodeClick,
  onNodeDoubleClick,
}: OpcUaTreeNodeProps) {
  const [expanded, setExpanded] = useState(false);

  // Only the two nodes whose selection boolean flips will re-render on click.
  const isSelected = useSyncExternalStore(
    selectionStore.subscribe,
    () => selectionStore.getSelectedId() === node.nodeId,
    () => false,
  );

  const variable = isVariableNode(node);
  const hasInlineChildren = Boolean(node.children && node.children.length > 0);
  const canExpand = !variable || hasInlineChildren;

  const handleToggle = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      if (!canExpand) return;
      setExpanded((prev) => !prev);
    },
    [canExpand],
  );

  const handleClick = useCallback(() => {
    onNodeClick(node);
  }, [onNodeClick, node]);

  const handleDoubleClick = useCallback(() => {
    onNodeDoubleClick(node);
  }, [onNodeDoubleClick, node]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Enter") {
        onNodeClick(node);
      }
    },
    [onNodeClick, node],
  );

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        className={`flex items-center gap-2 rounded-md py-1.5 pr-2 text-sm cursor-pointer select-none ${
          isSelected ? "bg-primary/15 text-primary font-medium" : "hover:bg-muted"
        }`}
      >
        <button
          type="button"
          onClick={handleToggle}
          disabled={!canExpand}
          aria-label={expanded ? "Collapse node" : "Expand node"}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded hover:bg-muted-foreground/15 ${!canExpand ? "invisible" : ""}`}
        >
          {expanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
        </button>

        {variable ? (
          <Tag className="h-4 w-4 shrink-0 text-primary" />
        ) : expanded ? (
          <FolderOpen className="h-4 w-4 shrink-0 text-amber-500" />
        ) : (
          <Folder className="h-4 w-4 shrink-0 text-amber-500" />
        )}

        <span className="truncate flex-1">{node.browseName || node.nodeId}</span>

        <Badge variant="outline" className="text-[10px] font-normal shrink-0">
          {node.nodeClass}
        </Badge>
      </div>

      {expanded && canExpand && (
        <OpcUaTreeChildren
          parentNode={node}
          parentKey={nodeKey}
          serverConfigId={serverConfigId}
          level={level + 1}
          selectionStore={selectionStore}
          useBrowseNodes={useBrowseNodes}
          onNodeClick={onNodeClick}
          onNodeDoubleClick={onNodeDoubleClick}
        />
      )}
    </div>
  );
});

export default OpcUaTreeNode;

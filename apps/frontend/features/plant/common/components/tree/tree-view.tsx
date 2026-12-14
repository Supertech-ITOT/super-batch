"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";

import { Button } from "@/common/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/common/components/ui/context-menu";

import { cn } from "@/common/lib/utils";
import { BaseTreeNode, TreeProps } from "./types";

export default function TreeView<T extends BaseTreeNode>({
  data,
  config,
  selectedNodeKey,
  actions = [],
  onSelect,
  onNodeClick,
  onAction,
  isActive,
}: TreeProps<T>) {
  return (
    <div>
      {data.map((node) => (
        <TreeNode
          key={`${node.type}-${node.id}`}
          node={node}
          level={0}
          config={config}
          selectedNodeKey={selectedNodeKey}
          actions={actions}
          onSelect={onSelect}
          onNodeClick={onNodeClick}
          onAction={onAction}
          isActive={isActive}
        />
      ))}
    </div>
  );
}

type NodeProps<T extends BaseTreeNode> = Omit<TreeProps<T>, "data"> & {
  node: T;
  level: number;
};

function TreeNode<T extends BaseTreeNode>({
  node,
  level,
  config,
  selectedNodeKey,
  actions = [],
  onSelect,
  onNodeClick,
  onAction,
  isActive,
}: NodeProps<T>) {
  const [open, setOpen] = useState(true);

  const nodeKey = `${node.type}-${node.id}`;
  const active = isActive?.(node) ?? selectedNodeKey === nodeKey;

  const children = node.children as T[] | undefined;
  const hasChildren = !!children?.length;

  const Icon = config[node.type as T["type"]].icon;

  const visibleActions = actions.filter((action) => action.show?.(node) ?? true);

  return (
    <div>
      <div className="flex items-center rounded-md select-none" style={{ paddingLeft: `${level * 20}px` }}>
        {hasChildren ? (
          <Button variant="ghost" size="icon" onClick={() => setOpen((prev) => !prev)} className="size-6 shrink-0 p-0!">
            {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          </Button>
        ) : (
          <div className="w-6 shrink-0" />
        )}

        <ContextMenu>
          <ContextMenuTrigger asChild>
            <Button
              variant="ghost"
              onClick={() => onNodeClick?.(node)}
              onContextMenu={() => onSelect?.(node)}
              className={cn(
                "flex h-7 min-w-0 flex-1 justify-start gap-2 px-1",
                "text-muted-foreground hover:text-muted-foreground",
                active && "bg-primary/5",
              )}
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate text-xs">{node.name}</span>
            </Button>
          </ContextMenuTrigger>

          <ContextMenuContent>
            <ContextMenuLabel>Actions</ContextMenuLabel>

            {visibleActions.map((action) => (
              <ContextMenuItem key={action.value} variant={action.variant} onClick={() => onAction?.(action.value, node)}>
                {action.label}
              </ContextMenuItem>
            ))}

            {!visibleActions.length && <ContextMenuItem disabled>No actions available</ContextMenuItem>}
          </ContextMenuContent>
        </ContextMenu>
      </div>

      {open && hasChildren && (
        <div className="relative">
          <div className="absolute top-0 bottom-0 w-px bg-border" style={{ left: `${level * 20 + 12}px` }} />

          {children.map((child) => (
            <TreeNode
              key={`${child.type}-${child.id}`}
              node={child}
              level={level + 1}
              config={config}
              selectedNodeKey={selectedNodeKey}
              actions={actions}
              onSelect={onSelect}
              onNodeClick={onNodeClick}
              onAction={onAction}
              isActive={isActive}
            />
          ))}
        </div>
      )}
    </div>
  );
}

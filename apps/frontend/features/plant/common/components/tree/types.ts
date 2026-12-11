import { LucideIcon } from "lucide-react";

export type BaseTreeNode<T extends string = string> = {
  id: string | number;
  name: string;
  type: T;
  children?: BaseTreeNode<T>[];
};

export type TreeAction<T> = {
  label: string;
  value: string;
  variant?: "default" | "destructive";
  show?: (node: T) => boolean;
};

export type TreeNodeConfig = {
  icon: LucideIcon;
  addLabel?: string | null;
};

export type TreeProps<T extends BaseTreeNode> = {
  data: T[];
  config: Record<T["type"], TreeNodeConfig>;
  selectedNodeKey?: string | null;

  actions?: TreeAction<T>[];

  onSelect?: (node: T) => void;
  onNodeClick?: (node: T) => void;
  onAction?: (action: string, node: T) => void;

  isActive?: (node: T) => boolean;
};

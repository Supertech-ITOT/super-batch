export interface BrowseTreeNode {
  nodeId: string;
  browseName: string;
  nodeClass: string;
  children?: BrowseTreeNode[] | null;
}

export interface BrowseNodesQueryResult {
  data?: BrowseTreeNode[];
  isLoading: boolean;
  isError: boolean;
}

export type UseBrowseNodesHook = (
  serverConfigId?: number,
  nodeId?: string,
  enabled?: boolean,
) => BrowseNodesQueryResult;

export function isVariableNode(node: BrowseTreeNode): boolean {
  return node.nodeClass?.toLowerCase() === "variable";
}

export function dedupeNodesById<T extends BrowseTreeNode>(nodes: T[]): T[] {
  const seen = new Set<string>();
  return nodes.filter((node) => {
    if (seen.has(node.nodeId)) {
      return false;
    }
    seen.add(node.nodeId);
    return true;
  });
}

export function getNodeKey(node: BrowseTreeNode, parentKey: string, index: number): string {
  return `${parentKey}/${node.nodeId}:${index}`;
}

export interface NodeSelectionStore {
  getSelectedId: () => string | undefined;
  setSelectedId: (nodeId?: string) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createNodeSelectionStore(): NodeSelectionStore {
  let selectedId: string | undefined;
  const listeners = new Set<() => void>();

  return {
    getSelectedId: () => selectedId,
    setSelectedId: (nextId?: string) => {
      if (selectedId === nextId) return;
      selectedId = nextId;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

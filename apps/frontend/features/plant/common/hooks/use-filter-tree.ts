import { useMemo } from "react";

export function useFilterTree<T extends { name: string; children?: T[] }>(data: T[] | undefined, search: string): T[] {
  return useMemo(() => {
    if (!data) return [];

    const query = search.trim().toLowerCase();
    if (!query) return data;

    const filterTree = (nodes: T[]): T[] => {
      return nodes.reduce<T[]>((acc, node) => {
        const children = filterTree(node.children ?? []);
        const matched = node.name.toLowerCase().includes(query);

        if (matched || children.length > 0) {
          acc.push({ ...node, children });
        }

        return acc;
      }, []);
    };

    return filterTree(data);
  }, [data, search]);
}

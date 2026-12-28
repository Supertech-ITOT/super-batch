import "@tanstack/react-table";
import type { UseBrowseNodesHook } from "@/common/components/opcua-node-picker/opcua-browse.utils";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> {
    align?: "left" | "center" | "right";
    inlineEditor?: "text" | "select" | "opcua-node" | "checkbox";
    options?: {
      label: string;
      value: string | number;
    }[];
    useBrowseNodes?: UseBrowseNodesHook;
    getServerConfigId?: (row: TData) => number | undefined;
  }
}

export {};

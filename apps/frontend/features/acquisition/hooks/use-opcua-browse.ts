import { useQuery } from "@tanstack/react-query";
import { browseOpcUaNodes } from "../service/opcua-connection.service";

export const useOpcUaBrowse = (serverConfigId?: number, nodeId?: string, enabled = true) => {
  return useQuery({
    queryKey: ["opcuaBrowse", serverConfigId ?? 0, nodeId ?? "root"] as const,
    queryFn: async () => {
      const res = await browseOpcUaNodes(serverConfigId!, nodeId);
      return res.data;
    },
    enabled: Boolean(serverConfigId && serverConfigId > 0) && enabled,
    staleTime: 30_000,
  });
};


import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import { OpcUaBrowseNode, OpcUaConnectionTestRequest, OpcUaConnectionTestResponse } from "../types/opcua-connection.types";

export const testOpcUaConnection = async (payload: OpcUaConnectionTestRequest) => {
  const res = await api.post<ApiResponse<OpcUaConnectionTestResponse>>("/acquisition/opcua/test-connection", payload);
  return res.data;
};

export const browseOpcUaNodes = async (serverConfigId: number, nodeId?: string) => {
  const res = await api.get<ApiResponse<OpcUaBrowseNode[]>>(`/acquisition/opcua/browse/${serverConfigId}`, {
    params: nodeId ? { nodeId } : undefined,
  });
  return res.data;
};

import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import { OpcUaConnectionTestRequest, OpcUaConnectionTestResponse } from "../types/opcua-connection.types";

export const testOpcUaConnection = async (payload: OpcUaConnectionTestRequest) => {
  const res = await api.post<ApiResponse<OpcUaConnectionTestResponse>>("/acquisition/opcua/test-connection", payload);
  return res.data;
};

import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import { OpcUaServerConfigRequest, OpcUaServerConfigResponse, OpcUaServerStatusResponse } from "../types/opcua.types";

export const getOpcUaServerConfigs = async () => {
  const res = await api.get<ApiResponse<OpcUaServerConfigResponse[]>>("/opcua/server-configs");
  return res.data;
};

export const getOpcUaServerConfigById = async (id: number) => {
  const res = await api.get<ApiResponse<OpcUaServerConfigResponse>>(`/opcua/server-configs/${id}`);
  return res.data;
};

export const createOpcUaServerConfig = async (data: OpcUaServerConfigRequest) => {
  const res = await api.post<ApiResponse<null>>("/opcua/server-configs", data);
  return res.data;
};

export const updateOpcUaServerConfig = async ({ id, data }: { id: number; data: OpcUaServerConfigRequest }) => {
  const res = await api.put<ApiResponse<null>>(`/opcua/server-configs/${id}`, data);
  return res.data;
};

export const deleteOpcUaServerConfig = async ({ id }: { id: number }) => {
  const res = await api.delete<ApiResponse<null>>(`/opcua/server-configs/${id}`);
  return res.data;
};

export const getOpcUaServerStatuses = async (ids: number[]) => {
  const res = await api.get<ApiResponse<OpcUaServerStatusResponse[]>>("/acquisition/opcua/status", {
    params: { ids: ids.join(",") },
  });
  return res.data;
};

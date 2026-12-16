import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import { ControlModuleRequest, ControlModuleResponse, BulkUpdateControlModuleRequest } from "../types/control-module.types";

export const getControlModules = async () => {
  const res = await api.get<ApiResponse<ControlModuleResponse[]>>("/control-modules");
  return res.data;
};

export const getControlModuleById = async (id: number) => {
  const res = await api.get<ApiResponse<ControlModuleResponse>>(`/control-modules/${id}`);
  return res.data;
};

export const getControlModulesByEquipmentId = async (equipmentId: number) => {
  const res = await api.get<ApiResponse<ControlModuleResponse[]>>(`/control-modules/equipment/${equipmentId}`);
  return res.data;
};

export const createControlModules = async (data: ControlModuleRequest) => {
  const res = await api.post<ApiResponse<null>>("/control-modules", data);
  return res.data;
};

export const createBulkControlModule = async (data: ControlModuleRequest[]) => {
  const res = await api.post<ApiResponse<null>>("/control-modules/bulk", data);
  return res.data;
};

export const updateControlModule = async ({ id, data }: { id: number; data: ControlModuleRequest }) => {
  const res = await api.put<ApiResponse<null>>(`/control-modules/${id}`, data);
  return res.data;
};

export const updateBulkControlModule = async (data: BulkUpdateControlModuleRequest) => {
  const res = await api.put<ApiResponse<null>>("/control-modules/bulk", data);
  return res.data;
};

export const deleteControlModule = async ({ id }: { id: number }) => {
  const res = await api.delete<ApiResponse<null>>(`/control-modules/${id}`);
  return res.data;
};

export const deleteBulkControlModule = async (ids: number[]) => {
  const res = await api.delete<ApiResponse<null>>("/control-modules/bulk", { data: ids });
  return res.data;
};

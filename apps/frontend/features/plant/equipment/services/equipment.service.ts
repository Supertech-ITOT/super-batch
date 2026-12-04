import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import {
  AssignEquipmentRequest,
  CreateEquipmentRequest,
  DeleteBulkEquipmentRequest,
  EquipmentResponse,
  UnAssignEquipmentRequest,
  UpdateEquipmentRequest,
} from "../../equipment/types/equipment.types";

export const getEquipments = async () => {
  const res = await api.get<ApiResponse<EquipmentResponse[]>>("/equipments");
  return res.data;
};

export const getEquipmentById = async (id: number) => {
  const res = await api.get<ApiResponse<EquipmentResponse>>(`/equipments/${id}`);
  return res.data;
};

export const createEquipment = async (data: CreateEquipmentRequest) => {
  const res = await api.post<ApiResponse<null>>("/equipments", data);
  return res.data;
};

export const updateEquipment = async ({ id, data }: { id: number; data: UpdateEquipmentRequest }) => {
  const res = await api.put<ApiResponse<null>>(`/equipments/${id}`, data);
  return res.data;
};

export const deleteEquipment = async ({ id }: { id: number }) => {
  const res = await api.delete<ApiResponse<null>>(`/equipments/${id}`);
  return res.data;
};

export const deleteBulkEquipment = async (id: DeleteBulkEquipmentRequest) => {
  const res = await api.delete<ApiResponse<null>>("/equipments/bulk", {
    data: id,
  });
  return res.data;
};

export const getByUnitId = async (unitId: number) => {
  const res = await api.get<ApiResponse<EquipmentResponse[]>>(`/equipments/by-unit/${unitId}`);
  return res.data;
};

export const assignEquipment = async (data: AssignEquipmentRequest) => {
  const res = await api.post<ApiResponse<null>>("/equipments/assign", data);
  return res.data;
};

export const unAssignEquipment = async (data: UnAssignEquipmentRequest) => {
  const res = await api.post<ApiResponse<null>>("/equipments/unassign", data);
  return res.data;
};

import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import { EquipmentHierarchyResponse } from "../types/equipment-hierarchy-types";

export const getEquipmentHierarchy = async () => {
  const res = await api.get<ApiResponse<EquipmentHierarchyResponse[]>>("/plant/equipment-hierarchy/equipment-hierarchy");
  return res.data;
};

import { useQuery } from "@tanstack/react-query";
import { getEquipmentHierarchy } from "../services/equipment-hierarchy.service";
import { queryKeys } from "@/features/common/hooks/query-keys";

export const useEquipmentHierarchy = () => {
  return useQuery({
    queryKey: queryKeys.equipmentHierarchy.all,
    queryFn: async () => {
      const res = await getEquipmentHierarchy();
      return res.data;
    },
  });
};

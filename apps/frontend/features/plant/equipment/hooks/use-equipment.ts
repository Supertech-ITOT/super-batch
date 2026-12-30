import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  assignEquipment,
  createEquipment,
  deleteBulkEquipment,
  deleteEquipment,
  getByUnitId,
  getEquipmentById,
  getEquipments,
  unAssignEquipment,
  updateEquipment,
} from "../services/equipment.service";
import { queryKeys } from "../../../common/hooks/query-keys";
import { invalidateQueries, queryDeps } from "@/features/common/hooks/query-deps";

export const useGetEquipment = () => {
  return useQuery({
    queryKey: queryKeys.equipments.list(),
    queryFn: async () => {
      const res = await getEquipments();
      return res.data;
    },
  });
};

export const useGetEquipmentById = (id?: number) => {
  return useQuery({
    queryKey: queryKeys.equipments.detail(id ?? 0),
    queryFn: async () => {
      const res = await getEquipmentById(id!);
      return res.data;
    },
    enabled: !!id,
  });
};

export const useUpdateEquipment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateEquipment,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.equipments);
    },
  });
};

export const useCreateEquipment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEquipment,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.equipments);
    },
  });
};

export const useDeleteEquipment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEquipment,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.equipments);
    },
  });
};

export const useDeleteBulkEquipment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBulkEquipment,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.equipments);
    },
  });
};

export const useGetEquipmentsByUnitId = (unitId?: number) => {
  return useQuery({
    queryKey: queryKeys.equipments.byUnit(unitId ?? 0),
    queryFn: async () => {
      const res = await getByUnitId(unitId!);
      return res.data;
    },
    enabled: !!unitId,
  });
};

export const useAssignEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: assignEquipment,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.equipments);
    },
  });
};

export const useUnAssignEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unAssignEquipment,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.equipments);
    },
  });
};

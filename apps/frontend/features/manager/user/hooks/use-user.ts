import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../../common/hooks/query-keys";
import {
  changePassword,
  createUser,
  deleteUser,
  getAllUsers,
  getAllUsersByPage,
  getCurrentUser,
  getUserById,
  resetFirstPassword,
  resetPassword,
  updateUser,
} from "../services/user.service";
import {
  invalidateQueries,
  queryDeps,
} from "@/features/common/hooks/query-deps";

export const useGetUser = () => {
  return useQuery({
    queryKey: queryKeys.users.list(),
    queryFn: async () => {
      const res = await getAllUsers();
      return res.data;
    },
  });
};

export const useGetUsersByPage = (page: number, size: number) => {
  return useQuery({
    queryKey: queryKeys.users.page({ page, size }),
    queryFn: async () => {
      const res = await getAllUsersByPage({ page, size });
      return res.data;
    },
  });
};

export const useGetUsersById = (id?: number) => {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? 0),
    queryFn: async () => {
      const res = await getUserById(id!);
      return res.data;
    },
    enabled: !!id,
  });
};
export const useGetCurrentUser = (enabled = true) => {
  return useQuery({
    queryKey: queryKeys.users.current(),
    queryFn: async () => {
      const res = await getCurrentUser();
      return res.data;
    },
    enabled,
    retry: false,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.users);
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.users);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.users);
    },
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: changePassword,
  });
};

export const useResetFirstPassword = () => {
  return useMutation({
    mutationFn: resetFirstPassword,
    onSuccess: () => {
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const user = JSON.parse(stored);
          user.passwordChangeRequired = false;
          localStorage.setItem("user", JSON.stringify(user));
        }
      } catch {
        localStorage.removeItem("user");
      }
    },
  });
};

export const useResetPassword = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: queryKeys.users.all,
      });
    },
  });
};

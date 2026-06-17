import { apiClient } from "#/api/apiClient";
import { API_URLS } from "#/api/apiUrls";
import type { TAdminListResponse, TAdminResponse } from "#/types";
import type {
  TCreateAdminForm,
  TUpdateAdminForm,
} from "@shared/validators/admin.validator";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys, type TListParams } from "./queryKeys";

/** Paginated/searchable list of admins (SUPER_ADMIN only on the backend). */
export function useAdmins(params: TListParams) {
  return useQuery({
    queryKey: queryKeys.admins.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.search) searchParams.set("search", params.search);
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));

      return apiClient
        .get(API_URLS.admin.list, { searchParams })
        .json<TAdminListResponse>();
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: TCreateAdminForm) => {
      const data = await apiClient
        .post(API_URLS.admin.create, { json: values })
        .json<TAdminResponse>();
      return data.admin;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admins.all });
    },
  });
}

export function useUpdateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      adminId,
      values,
    }: {
      adminId: string;
      values: TUpdateAdminForm;
    }) => {
      // Only send the password when the field was actually filled in.
      const payload: Partial<TUpdateAdminForm> = {
        name: values.name,
        adminType: values.adminType,
      };
      if (values.password) payload.password = values.password;

      const data = await apiClient
        .patch(API_URLS.admin.update(adminId), { json: payload })
        .json<TAdminResponse>();
      return data.admin;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admins.all });
    },
  });
}

export function useDeleteAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (adminId: string) => {
      await apiClient.delete(API_URLS.admin.remove(adminId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admins.all });
    },
  });
}

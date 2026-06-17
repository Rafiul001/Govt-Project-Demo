import { apiClient } from "#/api/apiClient";
import { API_URLS } from "#/api/apiUrls";
import type { TAuthResponse } from "#/types";
import type { TLoginForm } from "@shared/validators/auth.validator";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "./queryKeys";

/** Current authenticated admin (via the access cookie). */
export function useMe() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      const data = await apiClient.get(API_URLS.admin.me).json<TAuthResponse>();
      return data.admin;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

/** Log in with name + password (multipart form, as the API expects). */
export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: TLoginForm) => {
      const body = new FormData();
      body.set("name", values.name);
      body.set("password", values.password);
      const data = await apiClient
        .post(API_URLS.admin.login, { body })
        .json<TAuthResponse>();
      return data.admin;
    },
    onSuccess: (admin) => {
      queryClient.setQueryData(queryKeys.auth.me, admin);
    },
  });
}

/** Clear the session and wipe cached queries. */
export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.post(API_URLS.admin.logout);
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

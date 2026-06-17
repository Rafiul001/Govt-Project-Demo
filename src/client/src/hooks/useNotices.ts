import { apiClient } from "#/api/apiClient";
import { API_URLS } from "#/api/apiUrls";
import type { TNoticeListResponse, TNoticeResponse } from "#/types";
import type { TNoticeForm } from "@shared/validators/notice.validator";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys, type TListParams } from "./queryKeys";

const toNoticeFormData = (values: TNoticeForm): FormData => {
  const body = new FormData();
  body.set("title", values.title);
  body.set("description", values.description);
  if (values.link) body.set("link", values.link);
  if (values.image) body.set("image", values.image);
  if (values.pdf) body.set("pdf", values.pdf);
  return body;
};

/** Paginated/searchable list of notices (public read). */
export function useNotices(params: TListParams) {
  return useQuery({
    queryKey: queryKeys.notices.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.search) searchParams.set("search", params.search);
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));

      return apiClient
        .get(API_URLS.notice.list, { searchParams })
        .json<TNoticeListResponse>();
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: TNoticeForm) => {
      const data = await apiClient
        .post(API_URLS.notice.create, { body: toNoticeFormData(values) })
        .json<TNoticeResponse>();
      return data.notice;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notices.all });
    },
  });
}

export function useUpdateNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      noticeId,
      values,
    }: {
      noticeId: string;
      values: TNoticeForm;
    }) => {
      const data = await apiClient
        .patch(API_URLS.notice.update(noticeId), {
          body: toNoticeFormData(values),
        })
        .json<TNoticeResponse>();
      return data.notice;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notices.all });
    },
  });
}

export function useDeleteNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (noticeId: string) => {
      await apiClient.delete(API_URLS.notice.remove(noticeId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notices.all });
    },
  });
}

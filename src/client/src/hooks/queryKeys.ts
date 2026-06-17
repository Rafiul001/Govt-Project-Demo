// Centralized TanStack Query keys so queries and invalidations stay in sync.

export type TListParams = {
  search?: string;
  page?: number;
  limit?: number;
};

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  admins: {
    all: ["admins"] as const,
    list: (params: TListParams) => ["admins", "list", params] as const,
  },
  notices: {
    all: ["notices"] as const,
    list: (params: TListParams) => ["notices", "list", params] as const,
  },
} as const;

// Domain types shared across the client. These mirror the JSON the Hono API
// returns (dates arrive as ISO strings over the wire).

export const ADMIN_TYPE = {
  SUPER_ADMIN: "SUPER_ADMIN",
  DISTRICT_ADMIN: "DISTRICT_ADMIN",
} as const;

export type TAdminType = (typeof ADMIN_TYPE)[keyof typeof ADMIN_TYPE];

export const ADMIN_TYPE_LABELS: Record<TAdminType, string> = {
  SUPER_ADMIN: "Super Admin",
  DISTRICT_ADMIN: "District Admin",
};

export type TPublicAdmin = {
  _id: string;
  name: string;
  adminType: TAdminType;
  createdAt: string;
  updatedAt: string;
};

export type TNotice = {
  _id: string;
  title: string;
  description: string;
  link?: string;
  image?: string;
  pdf?: string;
  createdAt: string;
  updatedAt: string;
};

// ---- API response envelopes ------------------------------------------------

export type TAuthResponse = { admin: TPublicAdmin };

export type TAdminResponse = { admin: TPublicAdmin };

export type TAdminListResponse = {
  admins: TPublicAdmin[];
  page: number;
  limit: number;
  total: number;
};

export type TNoticeResponse = { notice: TNotice };

export type TNoticeListResponse = {
  notices: TNotice[];
  page: number;
  limit: number;
  total: number;
};

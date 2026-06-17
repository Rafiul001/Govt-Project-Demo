export const ADMIN_TYPE = {
  SUPER_ADMIN: "SUPER_ADMIN",
  DISTRICT_ADMIN: "DISTRICT_ADMIN",
} as const;

export const adminTypes = Object.values(ADMIN_TYPE);
export type IAdminTypes = (typeof adminTypes)[number];

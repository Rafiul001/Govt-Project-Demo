// Central registry of backend API routes. Paths are relative (no leading
// slash) because they are resolved against the ky `prefixUrl`. Use these with
// the `apiClient` instead of hard-coding URLs at the call site.

export const API_URLS = {
  admin: {
    login: "admin/login",
    refresh: "admin/refresh",
    logout: "admin/logout",
    me: "admin/me",
    list: "admin",
    create: "admin",
    update: (adminId: string) => `admin/${adminId}`,
    remove: (adminId: string) => `admin/${adminId}`,
  },
  notice: {
    list: "notice",
    detail: (noticeId: string) => `notice/${noticeId}`,
    create: "notice",
    update: (noticeId: string) => `notice/${noticeId}`,
    remove: (noticeId: string) => `notice/${noticeId}`,
  },
} as const;

// Uploaded files are stored on Cloudinary, so the DB persists the full delivery
// URL. These helpers exist only to give call sites a stable seam; they return
// the stored URL unchanged.
export const FILE_URLS = {
  image: (url: string) => url,
  pdf: (url: string) => url,
} as const;

import { z } from "zod";
import { objectId } from "./objectId.validator";

const title = z
  .string()
  .trim()
  .min(2, "Title must be at least 2 characters")
  .max(200, "Title must be at most 200 characters");
const description = z
  .string()
  .trim()
  .min(1, "Description is required")
  .max(5000, "Description must be at most 5000 characters");
const link = z.url("Enter a valid URL").max(2000);
// Image/PDF arrive as multipart file uploads; they are optional on a notice.
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const file = z
  .instanceof(File)
  .refine((f) => f.size <= MAX_FILE_BYTES, "File must be at most 5MB");

/** POST /notice — create a notice (multipart form: text fields + file uploads). */
export const createNoticeSchema = z.strictObject({
  title,
  description,
  link: link.optional(),
  image: file.optional(),
  pdf: file.optional(),
});
export type TCreateNoticeInput = z.infer<typeof createNoticeSchema>;

/** PATCH /notice/:noticeId — update a notice (multipart form, all optional). */
export const updateNoticeSchema = z
  .strictObject({
    title: title.optional(),
    description: description.optional(),
    link: link.optional(),
    image: file.optional(),
    pdf: file.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
export type TUpdateNoticeInput = z.infer<typeof updateNoticeSchema>;

/** Route param for a single notice. */
export const noticeParamSchema = z.strictObject({
  noticeId: objectId,
});
export type TNoticeParam = z.infer<typeof noticeParamSchema>;

/** GET /notice — list/filter notices (query string). */
export const listNoticeQuerySchema = z.strictObject({
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type TListNoticeQuery = z.infer<typeof listNoticeQuerySchema>;

/**
 * Notice modal form — used for both create (POST /notice) and update
 * (PATCH /notice/:noticeId). The link field allows an empty string (meaning
 * "no link"); image and PDF are optional uploads and an empty file field on
 * update keeps the existing file.
 */
export const noticeSchema = z.strictObject({
  title,
  description,
  link: z.union([z.literal(""), link]),
  image: file.optional(),
  pdf: file.optional(),
});
export type TNoticeForm = z.infer<typeof noticeSchema>;

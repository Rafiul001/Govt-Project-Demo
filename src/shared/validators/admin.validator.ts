import { adminTypes } from "@shared/enums/admin";
import { z } from "zod";
import { objectId } from "./objectId.validator";

const name = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name must be at most 100 characters");

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters");

const adminType = z.enum(adminTypes, { message: "Select an admin type" });

/**
 * POST /admin — create a new admin (JSON body). A super admin may only create
 * district admins, so `adminType` is intentionally omitted: the server always
 * forces DISTRICT_ADMIN and `strictObject` rejects any client-supplied type.
 */
export const createAdminSchema = z.strictObject({
  name,
  password,
});
export type TCreateAdminInput = z.infer<typeof createAdminSchema>;
/** Client-side alias for the create-admin payload. */
export type TCreateAdminForm = TCreateAdminInput;

/** PATCH /admin/:adminId — update an admin (JSON body, all optional). */
export const updateAdminSchema = z
  .strictObject({
    name: name.optional(),
    password: password.optional(),
    adminType: adminType.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
export type TUpdateAdminInput = z.infer<typeof updateAdminSchema>;
/** Client-side alias for the update-admin payload. */
export type TUpdateAdminForm = TUpdateAdminInput;

/** Route param for a single admin. */
export const adminParamSchema = z.strictObject({
  adminId: objectId,
});
export type TAdminParam = z.infer<typeof adminParamSchema>;

/** GET /admin — list/filter admins (query string). */
export const listAdminQuerySchema = z.strictObject({
  adminType: adminType.optional(),
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type TListAdminQuery = z.infer<typeof listAdminQuerySchema>;

/**
 * Single schema driving the admin modal form (create + edit). Password may be
 * left blank — on create that is rejected in the submit handler, and on edit it
 * means "keep the current password".
 */
export const adminFormSchema = z.strictObject({
  name,
  adminType,
  password: z.union([z.literal(""), password]),
});
export type TAdminForm = z.infer<typeof adminFormSchema>;

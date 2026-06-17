import { z } from "zod";

/** POST /admin/login — login form (submitted as an HTML form). */
export const loginSchema = z.strictObject({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type TLoginForm = z.infer<typeof loginSchema>;
/** Server-side alias for the login payload. */
export type TLoginInput = TLoginForm;

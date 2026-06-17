import { zValidator } from "@hono/zod-validator";
import { AdminModel } from "@shared/db/models/Admin";
import { ADMIN_TYPE } from "@shared/enums/admin";
import type { TPublicAdmin } from "@shared/types";
import {
  adminParamSchema,
  createAdminSchema,
  listAdminQuerySchema,
  updateAdminSchema,
} from "@shared/validators/admin.validator";
import { loginSchema } from "@shared/validators/auth.validator";
import { Hono } from "hono";
import { authenticator } from "../middlewares/autheticator";
import {
  clearAuthCookies,
  issueAuthCookies,
  rotateRefreshToken,
  type THonoAppBindings,
} from "../utils/auth";
import { hashPassword, verifyPassword } from "../utils/password";
import {
  badRequest,
  conflict,
  notFound,
  unauthorized,
} from "../utils/responses";

const adminRouter = new Hono<THonoAppBindings>();

// ---- Public auth routes -------------------------------------------------

// POST /admin/login — form login, sets access + refresh cookies.
adminRouter.post("/login", zValidator("form", loginSchema), async (c) => {
  const { name, password } = c.req.valid("form");

  const admin = await AdminModel.findOne({ name });
  const passwordOk =
    admin !== null && (await verifyPassword(password, admin.password));
  if (!admin || !passwordOk) {
    return unauthorized(c, "Invalid credentials");
  }

  const authAdmin: TPublicAdmin = {
    _id: admin._id,
    name: admin.name,
    adminType: admin.adminType,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  };
  await issueAuthCookies(c, authAdmin);
  return c.json({ admin: authAdmin });
});

// POST /admin/refresh — rotate tokens using the refresh cookie.
adminRouter.post("/refresh", async (c) => {
  const admin = await rotateRefreshToken(c);
  if (admin instanceof Response) {
    return admin;
  }
  return c.json({ admin });
});

// POST /admin/logout — clear cookies (must be authenticated).
adminRouter.post("/logout", authenticator(), (c) => {
  clearAuthCookies(c);
  return c.json({ message: "Logged out" });
});

// ---- Authenticated routes ----------------------------------------------

// GET /admin/me — current admin from the authenticator binding.
adminRouter.get("/me", authenticator(), (c) => {
  return c.json({ admin: c.get("admin") });
});

// GET /admin — list/filter admins (query). SUPER_ADMIN only.
adminRouter.get(
  "/",
  authenticator(ADMIN_TYPE.SUPER_ADMIN),
  zValidator("query", listAdminQuerySchema),
  async (c) => {
    const { adminType, search, page, limit } = c.req.valid("query");

    const filter: Record<string, unknown> = {};
    if (adminType) filter.adminType = adminType;
    if (search) filter.name = { $regex: search, $options: "i" };

    const [admins, total] = await Promise.all([
      AdminModel.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AdminModel.countDocuments(filter),
    ]);

    return c.json({ admins, page, limit, total });
  },
);

// POST /admin — create an admin (json). SUPER_ADMIN only.
// A super admin can only ever create district admins; the type is forced here
// and never taken from the request body.
adminRouter.post(
  "/",
  authenticator(ADMIN_TYPE.SUPER_ADMIN),
  zValidator("json", createAdminSchema),
  async (c) => {
    const { name, password } = c.req.valid("json");

    const exists = await AdminModel.exists({ name });
    if (exists) {
      return conflict(c, "Admin name already taken");
    }

    const created = await AdminModel.create({
      name,
      adminType: ADMIN_TYPE.DISTRICT_ADMIN,
      password: await hashPassword(password),
    });

    const admin: TPublicAdmin = {
      _id: created._id,
      name: created.name,
      adminType: created.adminType,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
    return c.json({ admin }, 201);
  },
);

// PATCH /admin/:adminId — update an admin (param + json). SUPER_ADMIN only.
adminRouter.patch(
  "/:adminId",
  authenticator(ADMIN_TYPE.SUPER_ADMIN),
  zValidator("param", adminParamSchema),
  zValidator("json", updateAdminSchema),
  async (c) => {
    const { adminId } = c.req.valid("param");
    const updates = c.req.valid("json");

    const update: Record<string, unknown> = {};
    if (updates.name !== undefined) update.name = updates.name;
    if (updates.adminType !== undefined) update.adminType = updates.adminType;
    if (updates.password !== undefined) {
      update.password = await hashPassword(updates.password);
    }

    const admin = await AdminModel.findByIdAndUpdate(adminId, update, {
      new: true,
    }).select("-password");
    if (!admin) {
      return notFound(c, "Admin not found");
    }

    return c.json({ admin });
  },
);

// DELETE /admin/:adminId — delete an admin (param). SUPER_ADMIN only.
adminRouter.delete(
  "/:adminId",
  authenticator(ADMIN_TYPE.SUPER_ADMIN),
  zValidator("param", adminParamSchema),
  async (c) => {
    const { adminId } = c.req.valid("param");

    // A super admin cannot delete their own account.
    if (String(c.get("admin")._id) === adminId) {
      return badRequest(c, "You cannot delete your own account");
    }

    const admin =
      await AdminModel.findByIdAndDelete(adminId).select("-password");
    if (!admin) {
      return notFound(c, "Admin not found");
    }

    return c.json({ message: "Admin deleted" });
  },
);

export default adminRouter;

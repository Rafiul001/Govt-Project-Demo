import type { TAdminDocument } from "@shared/db/models/Admin";
import type { Types } from "mongoose";

export type TWithObjectId<T> = T & { _id: Types.ObjectId };

// Admin shape safe to share with the client and attach to requests: the full
// admin document without the password hash.
export type TPublicAdmin = Omit<TAdminDocument, "password">;

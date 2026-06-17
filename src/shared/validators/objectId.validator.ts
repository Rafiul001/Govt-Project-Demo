import z from "zod";

// 24-char hex MongoDB ObjectId.
export const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

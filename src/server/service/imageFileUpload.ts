import type { Context } from "hono";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { config } from "../config";

export type UploadedImage = {
  // Stored filename — persist this; it is the handle for replace/delete.
  fileName: string;
  // Public URL the file is served at.
  url: string;
};

// Multipart form field the image is expected under.
const IMAGE_FIELD = "file";
// Subfolder of the storage root that images live in.
const SUBDIR = "image";
// Allowed image content types mapped to their canonical file extension.
const MIME_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

// Accepted file extensions, derived from the mime map.
const ALLOWED_EXTS = new Set(Object.values(MIME_EXT));

const storageDir = join(config.storage.dir, SUBDIR);

const ensureDir = async (): Promise<void> => {
  await mkdir(storageDir, { recursive: true });
};

const publicUrl = (fileName: string): string =>
  `${config.storage.urlPath}/${SUBDIR}/${fileName}`;

const absolutePath = (fileName: string): string =>
  // basename() strips any path segments, preventing traversal (e.g. "../").
  join(storageDir, basename(fileName));

/** Pull the uploaded image off the request, validating its type. */
const getUploadedImage = async (c: Context, field: string): Promise<File> => {
  const body = await c.req.parseBody();
  const file = body[field];
  if (!(file instanceof File)) {
    throw new Error(`Expected a file in form field "${field}"`);
  }
  const isImage =
    file.type in MIME_EXT || ALLOWED_EXTS.has(extname(file.name).toLowerCase());
  if (!isImage) {
    throw new Error("Uploaded file must be an image");
  }
  return file;
};

/** Pick a safe extension: prefer the content type, fall back to the name. */
const resolveExtension = (file: File): string =>
  MIME_EXT[file.type] ?? (extname(file.name).toLowerCase() || ".png");

/**
 * Read the uploaded image from the request and write it to local storage under
 * a generated, collision-free name. Returns the stored filename (persist this)
 * and its public URL.
 */
export const uploadImage = async (
  c: Context,
  field: string = IMAGE_FIELD,
): Promise<UploadedImage> => {
  const file = await getUploadedImage(c, field);
  await ensureDir();
  const fileName = `${randomUUID()}${resolveExtension(file)}`;
  await writeFile(
    absolutePath(fileName),
    Buffer.from(await file.arrayBuffer()),
  );
  return { fileName, url: publicUrl(fileName) };
};

/**
 * Replace an existing image with the one on the request.
 * Writes the new file, then removes the old one by its stored filename.
 */
export const replaceImage = async (
  c: Context,
  oldFileName: string,
  field: string = IMAGE_FIELD,
): Promise<UploadedImage> => {
  const uploaded = await uploadImage(c, field);
  if (oldFileName) {
    await deleteImage(oldFileName);
  }
  return uploaded;
};

/**
 * Delete an image by its stored filename.
 * Returns true once the file is gone (whether removed now or already absent).
 */
export const deleteImage = async (fileName: string): Promise<boolean> => {
  if (!fileName) {
    return false;
  }
  await rm(absolutePath(fileName), { force: true });
  return true;
};

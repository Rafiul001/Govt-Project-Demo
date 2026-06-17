import type { Context } from "hono";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { config } from "../config";

export type UploadedPdf = {
  // Stored filename — persist this; it is the handle for replace/delete.
  fileName: string;
  // Public URL the file is served at.
  url: string;
};

// Multipart form field the PDF is expected under.
const PDF_FIELD = "file";
// Subfolder of the storage root that PDFs live in.
const SUBDIR = "pdf";

const storageDir = join(config.storage.dir, SUBDIR);

const ensureDir = async (): Promise<void> => {
  await mkdir(storageDir, { recursive: true });
};

const publicUrl = (fileName: string): string =>
  `${config.storage.urlPath}/${SUBDIR}/${fileName}`;

const absolutePath = (fileName: string): string =>
  // basename() strips any path segments, preventing traversal (e.g. "../").
  join(storageDir, basename(fileName));

/** Pull the uploaded PDF off the request, validating it is a real PDF file. */
const getUploadedPdf = async (c: Context, field: string): Promise<File> => {
  const body = await c.req.parseBody();
  const file = body[field];
  if (!(file instanceof File)) {
    throw new Error(`Expected a file in form field "${field}"`);
  }
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    throw new Error("Uploaded file must be a PDF");
  }
  return file;
};

/**
 * Read the uploaded PDF from the request and write it to local storage under a
 * generated, collision-free name. Returns the stored filename (persist this)
 * and its public URL.
 */
export const uploadPdf = async (
  c: Context,
  field: string = PDF_FIELD,
): Promise<UploadedPdf> => {
  const file = await getUploadedPdf(c, field);
  await ensureDir();
  const fileName = `${randomUUID()}.pdf`;
  await writeFile(
    absolutePath(fileName),
    Buffer.from(await file.arrayBuffer()),
  );
  return { fileName, url: publicUrl(fileName) };
};

/**
 * Replace an existing PDF with the one on the request.
 * Writes the new file, then removes the old one by its stored filename.
 */
export const replacePdf = async (
  c: Context,
  oldFileName: string,
  field: string = PDF_FIELD,
): Promise<UploadedPdf> => {
  const uploaded = await uploadPdf(c, field);
  if (oldFileName) {
    await deletePdf(oldFileName);
  }
  return uploaded;
};

/**
 * Delete a PDF by its stored filename.
 * Returns true once the file is gone (whether removed now or already absent).
 */
export const deletePdf = async (fileName: string): Promise<boolean> => {
  if (!fileName) {
    return false;
  }
  await rm(absolutePath(fileName), { force: true });
  return true;
};

import { zValidator } from "@hono/zod-validator";
import { INoticeModel, NoticeModel } from "@shared/db/models/Notice";
import {
  createNoticeSchema,
  listNoticeQuerySchema,
  noticeParamSchema,
  updateNoticeSchema,
} from "@shared/validators/notice.validator";
import { Hono } from "hono";
import { QueryFilter } from "mongoose";
import { authenticator } from "../middlewares/autheticator";
import {
  deleteImage,
  replaceImage,
  uploadImage,
} from "../service/cloudinary/imageUpload";
import {
  deletePdf,
  replacePdf,
  uploadPdf,
} from "../service/cloudinary/pdfUpload";
import { type THonoAppBindings } from "../utils/auth";
import { notFound } from "../utils/responses";

const noticeRouter = new Hono<THonoAppBindings>();

// ---- Public read routes -------------------------------------------------

// GET /notice — list/filter notices (query).
noticeRouter.get("/", zValidator("query", listNoticeQuerySchema), async (c) => {
  const { search, page, limit } = c.req.valid("query");

  const filter: QueryFilter<INoticeModel> = {};
  if (search) filter.title = { $regex: search, $options: "i" };

  const [notices, total] = await Promise.all([
    NoticeModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    NoticeModel.countDocuments(filter),
  ]);

  return c.json({ notices, page, limit, total });
});

// GET /notice/:noticeId — fetch a single notice.
noticeRouter.get(
  "/:noticeId",
  zValidator("param", noticeParamSchema),
  async (c) => {
    const { noticeId } = c.req.valid("param");
    const notice = await NoticeModel.findById(noticeId).lean();
    if (!notice) {
      return notFound(c, "Notice not found");
    }
    return c.json({ notice });
  },
);

// ---- Authenticated write routes ----------------------------------------

// POST /notice — create a notice (multipart form).
noticeRouter.post(
  "/",
  authenticator(),
  zValidator("form", createNoticeSchema),
  async (c) => {
    const { title, description, link, image, pdf } = c.req.valid("form");

    const doc: Record<string, unknown> = { title, description };
    if (link) doc.link = link;
    if (image) doc.image = (await uploadImage(image)).url;
    if (pdf) doc.pdf = (await uploadPdf(pdf)).url;

    const notice = await NoticeModel.create(doc);
    return c.json({ notice }, 201);
  },
);

// PATCH /notice/:noticeId — update a notice (param + multipart form).
noticeRouter.patch(
  "/:noticeId",
  authenticator(),
  zValidator("param", noticeParamSchema),
  zValidator("form", updateNoticeSchema),
  async (c) => {
    const { noticeId } = c.req.valid("param");
    const { title, description, link, image, pdf } = c.req.valid("form");

    const notice = await NoticeModel.findById(noticeId);
    if (!notice) {
      return notFound(c, "Notice not found");
    }

    if (title !== undefined) notice.title = title;
    if (description !== undefined) notice.description = description;
    if (link !== undefined) notice.link = link;
    if (image) {
      notice.image = (await replaceImage(notice.image ?? "", image)).url;
    }
    if (pdf) {
      notice.pdf = (await replacePdf(notice.pdf ?? "", pdf)).url;
    }

    await notice.save();
    return c.json({ notice });
  },
);

// DELETE /notice/:noticeId — delete a notice and its uploaded files.
noticeRouter.delete(
  "/:noticeId",
  authenticator(),
  zValidator("param", noticeParamSchema),
  async (c) => {
    const { noticeId } = c.req.valid("param");
    const notice = await NoticeModel.findByIdAndDelete(noticeId);
    if (!notice) {
      return notFound(c, "Notice not found");
    }

    if (notice.image) await deleteImage(notice.image);
    if (notice.pdf) await deletePdf(notice.pdf);

    return c.json({ message: "Notice deleted" });
  },
);

export default noticeRouter;

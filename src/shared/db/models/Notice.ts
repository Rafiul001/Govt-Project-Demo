import { TWithObjectId } from "@shared/types";
import { model, Schema } from "mongoose";
import { DB } from "../constant/DB";

export interface INoticeModel {
  title: string;
  description: string;
  link?: string;
  image?: string;
  pdf?: string;

  createdAt: Date;
  updatedAt: Date;
}

export type TNoticeDocument = TWithObjectId<INoticeModel>;

const noticeSchema = new Schema<INoticeModel>(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    link: {
      type: String,
    },
    image: {
      type: String,
    },
    pdf: {
      type: String,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const NoticeModel = model(DB.NOTICE, noticeSchema);

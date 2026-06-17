import { adminTypes, IAdminTypes } from "@shared/enums/admin";
import { TWithObjectId } from "@shared/types";
import { model, Schema } from "mongoose";
import { DB } from "../constant/DB";

interface IAdminModel {
  adminType: IAdminTypes;
  name: string;
  password: string;

  createdAt: Date;
  updatedAt: Date;
}

export type TAdminDocument = TWithObjectId<IAdminModel>;

const adminSchema = new Schema<IAdminModel>(
  {
    adminType: {
      type: String,
      enum: adminTypes,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const AdminModel = model(DB.ADMIN, adminSchema);

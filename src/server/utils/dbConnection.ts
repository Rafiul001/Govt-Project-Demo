import mongoose from "mongoose";
import { config } from "../config";

export const connectDB = async (): Promise<void> => {
  await mongoose.connect(config.mongodbUri);
  console.log("Connected to MongoDB");
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
  console.log("Disconnected from MongoDB");
};

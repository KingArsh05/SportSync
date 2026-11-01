import { Schema } from "mongoose";

export const ALLOWED_TELEGRAM_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/pdf",
];

const telegramMediaSchema = new Schema(
  {
    file_id: {
      type: String,
      required: true,
      trim: true,
    },
    file_unique_id: {
      type: String,
      required: true,
      trim: true,
    },
    file_name: {
      type: String,
      trim: true,
    },
    mime_type: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      enum: {
        values: ALLOWED_TELEGRAM_MIME_TYPES,
        message: "{VALUE} is not a supported file type. Only JPEG, PNG, or PDF allowed",
      },
      default: "image/jpeg",
    },
    file_size: {
      type: Number,
      default: 0,
    },
    file_hash: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    _id: false,
  }
);

export default telegramMediaSchema;

import { Schema } from "mongoose";

export const ALLOWED_FILE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const storedFileSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },

    public_id: {
      type: String,
      required: true,
      trim: true,
    },

    resource_type: {
      type: String,
      required: true,
      enum: ["image", "raw"],
    },

    format: {
      type: String,
      required: true,
      lowercase: true,
    },

    original_name: {
      type: String,
      trim: true,
    },

    mime_type: {
      type: String,
      required: true,
      lowercase: true,
      enum: {
        values: ALLOWED_FILE_MIME_TYPES,
        message: "{VALUE} is not a supported file type.",
      },
    },

    size: {
      type: Number,
      required: true,
      min: 1,
    },

    file_hash: {
      type: String,
      required: true,
      trim: true,
    },

    uploaded_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

export default storedFileSchema;

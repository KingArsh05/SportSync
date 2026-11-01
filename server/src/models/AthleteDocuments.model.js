import mongoose, { Schema } from "mongoose";
import telegramMediaSchema from "./schemas/TelegramMedia.schema.js";

const athleteDocumentsSchema = new mongoose.Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    signature: {
      type: telegramMediaSchema,
      required: [true, "Signature document is required"],
    },
    aadhar_card_number: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{12}$/, "Enter a valid 12-digit Aadhaar number"],
      unique: true,
    },
    tenth_marksheet: {
      type: telegramMediaSchema,
      required: [true, "10th Marksheet document is required"],
    },
    twelfth_marksheet: {
      type: telegramMediaSchema,
      required: [true, "12th Marksheet document is required"],
    },
    last_available_dmc: {
      type: telegramMediaSchema,
      required: [true, "Last available DMC is required"],
    },
    verification_status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
      index: true,
    },
    rejection_reasons: [
      {
        _id: false,
        reason: {
          type: String,
          required: [true, "Rejection reason is required"],
          trim: true,
        },
        rejected_at: {
          type: Date,
          default: Date.now,
        },
        rejected_by: {
          type: Schema.Types.ObjectId,
          ref: "User",
        },
      },
    ],
  },
  {
    timestamps: true,
    strict: "throw",
    retainKeyOrder: true
  }
);

export const AthleteDocuments = mongoose.model(
  "AthleteDocuments",
  athleteDocumentsSchema
);

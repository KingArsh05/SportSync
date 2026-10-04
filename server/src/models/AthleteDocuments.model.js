import mongoose, { Schema } from "mongoose";

const fileDocumentSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    public_id: {
      type: String,
      trim: true,
    },
    uploaded_at: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const athleteDocumentsSchema = new mongoose.Schema(
  {
    athlete_id: {
      type: Schema.Types.ObjectId,
      ref: "AthleteProfile",
      required: true,
      unique: true,
      index: true,
    },
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    tenth_marksheet: {
      type: fileDocumentSchema,
      required: [true, "10th Marksheet document is required"],
    },
    twelfth_marksheet: {
      type: fileDocumentSchema,
      required: [true, "12th Marksheet document is required"],
    },
    last_available_dmc: {
      type: fileDocumentSchema,
      required: [true, "Last available DMC is required"],
    },
    photo: {
      type: fileDocumentSchema,
      required: [true, "Passport-sized photograph is required"],
    },
    signature: {
      type: fileDocumentSchema,
      required: [true, "Signature document is required"],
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
  }
);

export const AthleteDocuments = mongoose.model(
  "AthleteDocuments",
  athleteDocumentsSchema
);

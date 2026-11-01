import mongoose, { Schema } from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    status: {
      type: String,
      enum: ["logged_in", "logged_out", "expired"],
      default: "logged_in",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    strict: "throw",
    retainKeyOrder: true,
  }
);

export const Session = mongoose.model("Session", sessionSchema);

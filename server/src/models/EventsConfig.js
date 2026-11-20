import mongoose, { Schema } from "mongoose";

const EventsConfigSchema = new mongoose.Schema(
  {
    event_id: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    lastAssignedSerialNumber: {
      type: Number,
      required: true,
      default: 0,
    },
    freeSerialNumbers: {
      type: [Number],
      required: true,
      default: [],
    },
  },
  {
    timestamps: true,
    strict: "throw",
  }
);

export const EventsConfig = mongoose.model("EventsConfig", EventsConfigSchema);

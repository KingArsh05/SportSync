import mongoose from "mongoose";

// Official GNDEC Sports Merit Marks Matrix based on participation and positions
export const EVENT_LEVEL_MARKS = {
  "International Level": {
    "1st": 60,
    "2nd": 58,
    "3rd": 56,
    participation: 55,
  },
  "National Level / Inter-University Level": {
    "1st": 55,
    "2nd": 53,
    "3rd": 51,
    participation: 50,
  },
  "State Level / University Level": {
    "1st": 50,
    "2nd": 48,
    "3rd": 46,
    participation: 45,
  },
  "Institute Level": {
    "1st": 45,
    "2nd": 43,
    "3rd": 41,
    participation: 15,
  },
};

export const EVENT_LEVELS = Object.keys(EVENT_LEVEL_MARKS);

const eventSchema = new mongoose.Schema(
  {
    event_name: {
      type: String,
      required: [true, "Event name is required"],
      trim: true,
      minlength: [3, "Event name must be at least 3 characters long"],
      maxlength: [100, "Event name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    event_level: {
      type: String,
      required: [true, "Event level is required"],
      enum: {
        values: EVENT_LEVELS,
        message: "{VALUE} is not a valid event level",
      },
      default: "Institute Level",
      index: true,
    },
    event_date: {
      type: Date,
      required: [true, "Event date is required"],
      index: true,
    },
    event_time: {
      type: String,
      required: [true, "Event time is required"],
      trim: true,
      match: [
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "Please provide a valid 24-hour time format in HH:mm (e.g., '09:30' or '16:00')",
      ],
    },
    venue: {
      type: String,
      required: true,
      trim: true,
      minlength: [3, "Venue must be at least 3 characters long"],
      maxlength: [200, "Venue cannot exceed 200 characters"],
    },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: ["Male", "Female", "Both"],
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
    retainKeyOrder: true

  }
);

export const Event = mongoose.model("Event", eventSchema);

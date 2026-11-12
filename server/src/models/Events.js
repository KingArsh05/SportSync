import mongoose from "mongoose";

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

const eventTypeSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, "Event classification type is required"],
      enum: {
        values: ["individual", "team"],
        message: "{VALUE} is not a valid event classification type",
      },
      default: "individual",
    },
    max_teams: {
      type: Number,
      min: [2, "Team event must have at least 2 teams"],
      validate: {
        validator: function (val) {
          if (this.type === "team") {
            return typeof val === "number" && val >= 2;
          }
          return true;
        },
        message: "max_teams is required and must be at least 2 for team events",
      },
    },
    max_members: {
      type: Number,
      min: [2, "Team must have at least 2 members"],
      validate: {
        validator: function (val) {
          if (this.type === "team") {
            return typeof val === "number" && val >= 2;
          }
          return true;
        },
        message:
          "max_members is required and must be at least 2 for team events",
      },
    },
    max_participants: {
      type: Number,
      min: [1, "Max participants must be at least 1"],
    },
  },
  { _id: false }
);

eventTypeSchema.pre("validate", function () {
  if (this.type === "individual") {
    this.max_teams = undefined;
    this.max_members = undefined;
  } else if (this.type === "team") {
    this.max_participants = undefined;
  }
});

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
    event_type: {
      type: eventTypeSchema,
      required: [true, "Event type details are required"],
    },
    event_level: {
      type: String,
      required: [true, "Event level is required"],
      enum: {
        values: EVENT_LEVELS,
        message: "{VALUE} is not a valid event level",
      },
      default: "Institute Level",
    },
    event_date: {
      type: Date,
      required: [true, "Event date is required"],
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
    },
    announcement: {
      type: String,
      default: null,
    },

    announcement_generated_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  }
);

export const Event = mongoose.model("Event", eventSchema);

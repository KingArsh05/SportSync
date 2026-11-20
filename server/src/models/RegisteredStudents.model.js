import mongoose, { Schema } from "mongoose";

const RegisteredStudentsSchema = new mongoose.Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    event_id: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    registration_type: {
      type: {
        type: String,
        enum: ["individual", "team-captain", "team-member"],
        required: true,
      },

      captain_id: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
    },
    status: {
      type: String,
      enum: ["not-marked", "present", "absent"],
      default: "not-marked",
    },
    position: {
      type: Number,
      enum: [0, 1, 2, 3],
      required: true,
      default: 0,
    },
    certificate_serial_number: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: false,
    versionKey: false,
    strict: "throw",
  }
);

RegisteredStudentsSchema.pre("validate", function () {
  const { type, captain_id } = this.registration_type ?? {};

  if (type === "team-member" && !captain_id) {
    throw new Error("Captain ID is required for team members");
  }

  if (type !== "team-member" && captain_id != null) {
    throw new Error("Captain ID is only allowed for team members");
  }

  if (type === "team-member" && captain_id?.equals(this.user_id)) {
    throw new Error("A student cannot be their own captain");
  }
});

export const RegisteredStudents = mongoose.model(
  "RegisteredStudents",
  RegisteredStudentsSchema
);

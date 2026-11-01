import mongoose, { Schema } from "mongoose";
import {
  COURSE_OPTIONS,
  ALL_YEAR_OPTIONS,
  COURSE_BRANCH_MAP,
  getYearOptions,
} from "../utils/academicData.js";
import telegramMediaSchema from "./schemas/TelegramMedia.schema.js";

const athleteProfileSchema = new mongoose.Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    athlete_photo_pic_doc: {
      type: telegramMediaSchema,
      required: true,
    },
    full_name: {
      type: String,
      trim: true,
      required: true,
      minlength: [3, "Full name must be at least 3 characters long"],
      maxlength: [50, "Full name cannot exceed 50 characters"],
    },
    father_name: {
      type: String,
      trim: true,
      required: true,
      minlength: [3, "Full name must be at least 3 characters long"],
      maxlength: [50, "Full name cannot exceed 50 characters"],
    },
    date_of_birth: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          const today = new Date();
          const age = today.getFullYear() - value.getFullYear();

          return age >= 16 && age <= 100;
        },
        message: "Enter a valid date of birth",
      },
    },
    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female"],
    },
    course: {
      type: String,
      required: true,

      enum: {
        values: COURSE_OPTIONS,
        message: "{VALUE} is not a supported course",
      },
    },
    branch: {
      type: String,
      trim: true,
      required: true,
      validate: {
        validator: function (branchValue) {
          if (!branchValue) return true; // Optional or not filled yet
          if (!this.course) return true;
          const allowedBranches = COURSE_BRANCH_MAP[this.course] || [];
          // If the course specifies branches, validate membership
          return (
            allowedBranches.length === 0 ||
            allowedBranches.includes(branchValue)
          );
        },
        message: function (props) {
          return `'${props.value}' is not a valid branch for ${this.course}`;
        },
      },
    },
    crn: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    urn: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    year: {
      type: String,
      required: true,
      enum: {
        values: ALL_YEAR_OPTIONS,
        message: "{VALUE} is not a valid academic year",
      },
      validate: {
        validator: function (yearValue) {
          if (!yearValue || !this.course) return true;
          const validYears = getYearOptions(this.course);
          return validYears.includes(yearValue);
        },
        message: function (props) {
          return `'${props.value}' exceeds the program duration for ${this.course}`;
        },
      },
    },
    phone: {
      type: String,
      trim: true,
      required: true,
      minlength: 10,
      maxlength: 10,
      match: [/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number"],
    },
  },
  {
    timestamps: true,
    strict: "throw",
    retainKeyOrder: true,
  }
);

export const AthleteProfile = mongoose.model(
  "AthleteProfile",
  athleteProfileSchema
);

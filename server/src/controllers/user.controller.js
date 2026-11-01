import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";
import { formatDateTime } from "../utils/generator.js";
import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { telegramFileSaver } from "../utils/telegram/telegramStorage.js";

import crypto from "crypto";

const roleAccessPoints = (role) => {
  if (role === "manager") return 4;
  if (role === "teacher") return 3;
  if (role === "admin") return 2;
  if (role === "student") return 1;
  return 0;
};

export const getCurrentUser = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const { user } = req;

  const is_athlete_profile_completed = await AthleteProfile.findOne({
    user_id: user._id,
  });

  const userResponse = {
    username: user.username,
    email: user.email,
    role: user.role,
    is_provisional: user.is_provisional,
    is_athlete_profile_completed: !!is_athlete_profile_completed,
  };
  if (user.is_provisional) {
    userResponse.provisional_expires_at = formatDateTime(
      user.provisional_expires_at
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(userResponse, "User fetched successfully"));
});

export const getAllUsers = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const users = await User.find().select("-password -updatedAt -__v");

  return res
    .status(200)
    .json(new ApiResponse(users, "Users fetched successfully"));
});

export const athleteProfileDetails = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }
  const { user } = req;

  const {
    full_name,
    father_name,
    date_of_birth,
    gender,
    crn,
    urn,
    course,
    branch,
    year,
    phone,
  } = req.body;

  const athletePhotoPicDoc = req.file;

  const existingProfile = await AthleteProfile.findOne({ user_id: user._id })
    .select("athlete_photo_pic_doc")
    .lean();

  if (!existingProfile && !athletePhotoPicDoc) {
    throw new ApiError(
      400,
      "Athlete photo is required for initial profile creation."
    );
  }

  const newTelegramFile = athletePhotoPicDoc
    ? await telegramFileSaver(
        athletePhotoPicDoc,
        user.username,
        existingProfile?.athlete_photo_pic_doc?.file_hash
      )
    : null;

  const profilePayload = {
    full_name,
    father_name,
    date_of_birth,
    gender,
    crn: crn ? String(crn).trim() : null,
    urn: urn ? String(urn).trim() : null,
    course,
    branch,
    year,
    phone,
    ...(newTelegramFile && { athlete_photo_pic_doc: newTelegramFile }),
  };

  let athleteProfile;
  let isCreated = false;

  if (!existingProfile) {
    try {
      athleteProfile = await AthleteProfile.create({
        user_id: user._id,
        ...profilePayload,
      });
      isCreated = true;
    } catch (insertErr) {
      if (insertErr.code === 11000 && insertErr.keyPattern?.user_id) {
        athleteProfile = await AthleteProfile.findOneAndUpdate(
          { user_id: user._id },
          { $set: profilePayload },
          {
            returnDocument: "after",
            runValidators: true,
            lean: true,
            select: "-__v",
          }
        );
      } else {
        throw insertErr;
      }
    }
  } else {
    athleteProfile = await AthleteProfile.findOneAndUpdate(
      { user_id: user._id },
      { $set: profilePayload },
      {
        returnDocument: "after",
        runValidators: true,
        lean: true,
        select: "-__v",
      }
    );
  }

  return res
    .status(isCreated ? 201 : 200)
    .json(
      new ApiResponse(
        athleteProfile,
        isCreated
          ? "Athlete profile created successfully."
          : "Athlete profile updated successfully."
      )
    );
});

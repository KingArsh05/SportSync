import crypto from "node:crypto";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";
import { formatDateTime } from "../utils/generator.js";
import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { uploadToCloudinary } from "../utils/cloudinary/cloudinary.js";
import { Otp } from "../models/Otp.model.js";
import { otpGenerator, verifyOtp } from "../utils/generator.js";
import { mailSender } from "../utils/mailSender.js";
import { Event } from "../models/Events.js";
import { EventsConfig } from "../models/EventsConfig.js";
import { RegisteredStudents } from "../models/RegisteredStudents.model.js";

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

  const is_athlete_profile_details_exists = await AthleteProfile.findOne({
    user_id: user._id,
  });

  const userResponse = {
    username: user.username,
    email: user.email,
    role: user.role,
    is_provisional: user.is_provisional,
    is_athlete_profile_details_exists: !!is_athlete_profile_details_exists,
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

export const upsertAthleteProfile = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }
  const user = req.user;
  const {
    full_name,
    father_name,
    date_of_birth,
    gender,
    phone,
    course,
    branch,
    crn,
    urn,
    year,
  } = req.body;

  const existingProfile = await AthleteProfile.findOne({
    user_id: user._id,
  });
  const updateData = {
    full_name,
    father_name,
    date_of_birth,
    gender,
    phone,
    course,
    branch,
    crn,
    urn,
    year,
  };

  if (!existingProfile && !req.file) {
    throw new ApiError(400, "Athlete photo is required.");
  }

  if (req.file) {
    const fileHash = crypto
      .createHash("sha256")
      .update(req.file.buffer)
      .digest("hex");

    if (existingProfile?.athlete_photo?.file_hash === fileHash) {
      throw new ApiError(409, "This photo is already uploaded.");
    }

    const uploadedPhoto = await uploadToCloudinary(
      req.file,
      "athlete-profile-pic",
      "image"
    );
    updateData.athlete_photo = uploadedPhoto;
  }

  const athleteProfile = await AthleteProfile.findOneAndUpdate(
    { user_id: user._id },
    { $set: updateData },
    {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  return res
    .status(200)
    .json(
      new ApiResponse(athleteProfile, "Athlete profile saved successfully.")
    );
});

export const getAthleteProfile = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }
  const { user } = req;

  const athleteProfile = await AthleteProfile.findOne({
    user_id: user._id,
  })
    .select(
      "-_id athlete_photo.url branch course crn date_of_birth father_name full_name gender phone urn year"
    )
    .lean();

  const response = {
    ...athleteProfile,
    athlete_photo: athleteProfile?.athlete_photo?.url ?? null,
  };

  return res
    .status(200)
    .json(new ApiResponse(response, "Athlete profile fetched successfully."));
});

// provisional users when try to add legistimate college email
export const requestEmailUpdateOtp = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const { user } = req;
  const { newEmail } = req.body;
  const normalizedEmail = String(newEmail || "")
    .trim()
    .toLowerCase();

  if (!normalizedEmail) {
    throw new ApiError(400, "Official college email is required.");
  }

  if (!/^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/.test(normalizedEmail)) {
    throw new ApiError(400, "Email must be a valid @gndec.ac.in address.");
  }

  if (normalizedEmail === user.email.toLowerCase()) {
    throw new ApiError(
      400,
      "Enter a new email address. Current email is expired."
    );
  }

  const existingAccount = await User.findOne({ email: normalizedEmail }).lean();
  if (existingAccount && String(existingAccount._id) !== String(user._id)) {
    throw new ApiError(
      409,
      "This email is already linked to another student account."
    );
  }

  const now = Date.now();
  const existingOtp = await Otp.findOne({
    email: normalizedEmail,
    otp_type: "emailUpdate",
  }).lean();

  if (existingOtp) {
    const ageMs = now - new Date(existingOtp.createdAt).getTime();
    if (ageMs < 5 * 60 * 1000) {
      const waitSec = Math.ceil((5 * 60 * 1000 - ageMs) / 1000);
      throw new ApiError(
        429,
        `Please wait ${waitSec}s before requesting another verification code.`,
        [{ leftSeconds: waitSec }]
      );
    }
    await Otp.deleteMany({ email: normalizedEmail, otp_type: "emailUpdate" });
  }

  const otp = otpGenerator();
  await Otp.create({
    email: normalizedEmail,
    otp,
    otp_type: "emailUpdate",
    createdAt: new Date(),
  });

  try {
    await mailSender(user.username, normalizedEmail, otp, "email_update");
  } catch (err) {
    console.error("❌ Email update OTP delivery failed:", err.message);
    await Otp.deleteMany({ email: normalizedEmail, otp_type: "emailUpdate" });
    throw new ApiError(
      500,
      "Failed to send verification code. Please try again later."
    );
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        null,
        `Verification code dispatched to ${normalizedEmail}.`
      )
    );
});

// provisional users when try to verify added legistimate college email
export const verifyAndUpdateEmail = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const { user } = req;
  const { newEmail, otp } = req.body;
  const normalizedEmail = String(newEmail || "")
    .trim()
    .toLowerCase();
  const cleanOtp = String(otp || "").trim();

  if (!normalizedEmail || !cleanOtp) {
    throw new ApiError(400, "New email and 6-digit OTP code are required.");
  }

  if (!/^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/.test(normalizedEmail)) {
    throw new ApiError(400, "Email must be a valid @gndec.ac.in address.");
  }

  const otpDoc = await Otp.findOne({
    email: normalizedEmail,
    otp_type: "emailUpdate",
  });

  if (!otpDoc) {
    throw new ApiError(
      400,
      "No active verification code found for this email. Please request a new one."
    );
  }

  const otpExpiryMs = 5 * 60 * 1000;
  const ageMs = Date.now() - new Date(otpDoc.createdAt).getTime();
  if (ageMs > otpExpiryMs) {
    await Otp.deleteOne({ _id: otpDoc._id });
    throw new ApiError(
      400,
      "Verification code expired. Please request a new OTP."
    );
  }

  const isValid = verifyOtp(cleanOtp, otpDoc.otp);
  if (!isValid) {
    const updated = await Otp.findByIdAndUpdate(
      otpDoc._id,
      { $inc: { attempts: 1 } },
      { returnDocument: "after" }
    );

    if (updated?.attempts >= 3) {
      await Otp.deleteOne({ _id: otpDoc._id });
      throw new ApiError(
        400,
        "Too many invalid attempts. Code expired. Please request a new OTP."
      );
    }

    throw new ApiError(
      400,
      `Incorrect verification code. ${3 - (updated?.attempts || 0)} attempts remaining.`
    );
  }

  await Otp.deleteOne({ _id: otpDoc._id });

  const existingAccount = await User.findOne({ email: normalizedEmail }).lean();
  if (existingAccount && String(existingAccount._id) !== String(user._id)) {
    throw new ApiError(
      409,
      "This college email is already in use by another account."
    );
  }

  const updatedUser = await User.findByIdAndUpdate(
    user._id,
    {
      $set: {
        email: normalizedEmail,
        is_email_verified: true,
        is_provisional: false,
        provisional_expires_at: null,
      },
    },
    { returnDocument: "after", runValidators: true }
  ).select("-password -__v");

  return res.status(200).json(
    new ApiResponse(
      {
        user: {
          username: updatedUser.username,
          email: updatedUser.email,
          role: updatedUser.role,
          is_provisional: updatedUser.is_provisional,
          is_email_verified: updatedUser.is_email_verified,
        },
      },
      "Official college email verified and updated successfully!"
    )
  );
});

export const getEvents = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }
  const { user } = req;
  if (roleAccessPoints(user.role) >= 3) {
    const allEvents = (await Event.find({}).select("-__v").lean()).map(
      ({ _id, ...event }) => ({
        ...event,
        event_id: _id,
      })
    );
    return res
      .status(200)
      .json(new ApiResponse(allEvents, "Events fetched successfully!"));
  } else {
    const activeEvents = await Event.find({ status: "active" }).select(
      "-_id -__v"
    );
    return res
      .status(200)
      .json(
        new ApiResponse(activeEvents, "Active events fetched successfully!")
      );
  }
});

export const registerStudentInEvent = asyncHandler(async (req, res) => {
  const { event_id, event_name, generated_at } = req.body;
  const user = req.user;

  const qrGeneratedEpoch = new Date(generated_at).getTime();
  if (Number.isNaN(qrGeneratedEpoch)) {
    throw new ApiError(400, "Invalid QR timestamp");
  }

  if (Date.now() > qrGeneratedEpoch + 5 * 60 * 1000) {
    // 10 seconds
    throw new ApiError(410, "Registration QR has expired!");
  }

  let registerStudentDoc;
  try {
    registerStudentDoc = await RegisteredStudents.create({
      user_id: user._id,
      event_id,
      registration_type: {
        type: "individual",
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(
        409,
        `${user.username[0].toUpperCase() + user.username.slice(1).toLowerCase()} is already registered for ${event_name || "this event"}!`
      );
    }
    throw error;
  }
  const response = {
    registration_id: registerStudentDoc._id,
    username: user.username,
    event_name,
    registered_at: new Date().toISOString(),
  };

  return res
    .status(201)
    .json(new ApiResponse(response, "Registeration successful!"));
});

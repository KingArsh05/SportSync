import crypto from "node:crypto";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";
import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { uploadToCloudinary } from "../utils/cloudinary/cloudinary.js";
import { Otp } from "../models/Otp.model.js";
import { otpGenerator, verifyOtp } from "../utils/generator.js";
import { mailSender } from "../utils/mailSender.js";
import { Event } from "../models/Events.js";
import { RegisteredStudents } from "../models/RegisteredStudents.model.js";
import mongoose from "mongoose";

const roleAccessPoints = (role) => {
  if (role === "manager") return 4;
  if (role === "teacher") return 3;
  if (role === "admin") return 2;
  if (role === "student") return 1;
  return 0;
};

export const getCurrentUser = asyncHandler(async (req, res) => {
  const { user } = req;
  const is_student = user.role === "student";

  const athleteProfileExists = is_student
    ? !!(await AthleteProfile.exists({ user_id: user._id }))
    : false;

  const is_profile_complete = is_student
    ? athleteProfileExists &&
      (!user.is_provisional ||
        (user.provisional_expires_at &&
          Date.now() < new Date(user.provisional_expires_at).getTime()))
    : true;

  return res.status(200).json(
    new ApiResponse(
      {
        username: user.username,
        email: user.email,
        role: user.role,
        is_profile_complete,

        ...(is_student && {
          profile_details: {
            is_provisional: Boolean(user.is_provisional),
            provisional_expires_at: user.provisional_expires_at || null,
          },
        }),
      },
      "User fetched successfully"
    )
  );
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
  const { user } = req;

  const has_management_level_access = roleAccessPoints(user.role) >= 3;
  const query = has_management_level_access ? {} : { status: "active" };
  const events = await Event.find(query).select("-__v").lean();
  const formattedEvents = events.map(({ _id, ...event }) => ({
    ...event,
    event_id: _id,
  }));

  return res
    .status(200)
    .json(
      new ApiResponse(
        formattedEvents,
        has_management_level_access
          ? "Events fetched successfully!"
          : "Active events fetched successfully!"
      )
    );
});

export const registerStudentInEvent = asyncHandler(async (req, res) => {
  const { user } = req;
  const { event_id } = req.body;

  const [event, athleteProfile] = await Promise.all([
    Event.findById(event_id).lean(),
    AthleteProfile.findOne({ user_id: user._id }).select("gender").lean(),
  ]);
  if (!event) {
    throw new ApiError(404, "Event not found");
  }
  if (event.status !== "active") {
    throw new ApiError(400, "Registration is closed for this event");
  }
  if (!athleteProfile) {
    throw new ApiError(
      404,
      "Athlete profile not found. Please complete your profile first."
    );
  }

  if (event.category !== "Both" && event.category !== athleteProfile.gender) {
    throw new ApiError(
      403,
      `This event is only open to ${event.category} participants.`
    );
  }

  if (event.event_type.type === "team") {
    throw new ApiError(
      400,
      "This is a team event. You cannot register individually. Please join through your team captain or register your team."
    );
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const isAlreadyRegistered = await RegisteredStudents.exists({
      user_id: user._id,
      event_id: event._id,
    }).session(session);
    if (isAlreadyRegistered) {
      throw new ApiError(400, "You are already registered for this event.");
    }

    const currentCount = await RegisteredStudents.countDocuments({
      event_id: event._id,
    }).session(session);
    if (currentCount >= event.event_type.max_participants) {
      throw new ApiError(
        400,
        `Registration limit reached! Maximum ${event.event_type.max_participants} participant(s) allowed.`
      );
    }

    await RegisteredStudents.create(
      [
        {
          user_id: user._id,
          event_id: event._id,
          registration_type: {
            type: "individual",
            captain_id: null,
          },
          status: "not-marked",
          position: 0,
        },
      ],
      { session }
    );
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();

    if (error.code === 11000) {
      throw new ApiError(400, "You are already registered for this event.");
    }
    throw error;
  } finally {
    session.endSession();
  }
  return res
    .status(201)
    .json(new ApiResponse(null, "Registration successful!"));
});

export const registerStudentInEventViaQR = asyncHandler(async (req, res) => {
  const { user } = req;
  const { event_id, is_team_event, generated_at } = req.body;

  if (!event_id) {
    throw new ApiError(400, "Invalid QR Code: Missing event information.");
  }

  // 1. 5-Minute Expiry Verification
  // 5 minutes = 5 * 60 * 1000 = 300,000 milliseconds
  const QR_EXPIRY_MS = 5 * 60 * 1000;
  const qrGeneratedTimestamp = Number(generated_at);

  if (!qrGeneratedTimestamp || isNaN(qrGeneratedTimestamp)) {
    throw new ApiError(400, "Invalid QR Pass: Missing or corrupt timestamp.");
  }

  const now = Date.now();
  if (now - qrGeneratedTimestamp > QR_EXPIRY_MS) {
    throw new ApiError(
      410,
      "This QR Code has expired (valid for 5 minutes). Please ask your manager/teacher to generate a new QR."
    );
  }

  // 2. Fetch Event & Athlete Profile in parallel
  const [event, athleteProfile] = await Promise.all([
    Event.findById(event_id).lean(),
    AthleteProfile.findOne({ user_id: user._id })
      .select("gender full_name")
      .lean(),
  ]);

  if (!event) {
    throw new ApiError(404, "Event not found.");
  }
  if (event.status !== "active") {
    throw new ApiError(400, "Registration is closed for this event.");
  }
  if (!athleteProfile) {
    throw new ApiError(
      404,
      "Athlete profile not found. Please complete your profile first."
    );
  }

  // 3. Gender Eligibility Check
  if (event.category !== "Both" && event.category !== athleteProfile.gender) {
    throw new ApiError(
      403,
      `This event is only open to ${event.category} participants.`
    );
  }

  // 4. Concurrency-Safe Transaction
  const isTeam = event.event_type.type === "team";
  const registrationType = isTeam ? "team-captain" : "individual";
  const roleTitle = isTeam ? "Team Captain" : "Participant";

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    // Prevent duplicate registrations
    const isAlreadyRegistered = await RegisteredStudents.exists({
      user_id: user._id,
      event_id: event._id,
    }).session(session);

    if (isAlreadyRegistered) {
      throw new ApiError(409, "You are already registered for this event.");
    }

    if (isTeam) {
      // Check maximum teams (captains) limit
      const currentCaptainsCount = await RegisteredStudents.countDocuments({
        event_id: event._id,
        "registration_type.type": "team-captain",
      }).session(session);

      if (currentCaptainsCount >= event.event_type.max_teams) {
        throw new ApiError(
          400,
          `Team registration limit reached! Maximum ${event.event_type.max_teams} teams allowed for this tournament.`
        );
      }
    } else {
      // Check maximum individual participants limit
      const currentParticipantsCount = await RegisteredStudents.countDocuments({
        event_id: event._id,
      }).session(session);

      if (currentParticipantsCount >= event.event_type.max_participants) {
        throw new ApiError(
          400,
          `Participant capacity reached! Maximum ${event.event_type.max_participants} participant(s) allowed.`
        );
      }
    }

    // Insert registration record
    await RegisteredStudents.create(
      [
        {
          user_id: user._id,
          event_id: event._id,
          registration_type: {
            type: registrationType,
            captain_id: null,
          },
          status: "not-marked",
          position: 0,
        },
      ],
      { session }
    );

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();

    if (error.code === 11000) {
      throw new ApiError(409, "You are already registered for this event.");
    }
    throw error;
  } finally {
    session.endSession();
  }

  return res
    .status(201)
    .json(
      new ApiResponse(null, `${roleTitle} registered successfully via QR!`)
    );
});

export const getStudentRegisteredEvents = asyncHandler(async (req, res) => {
  const { user } = req;

  // Retrieve user's registrations from RegisteredStudents
  // Selectively project only necessary fields
  const registrations = await RegisteredStudents.find({ user_id: user._id })
    .populate({
      path: "event_id",
      select: "event_name date time venue category event_type status",
    })
    .select("event_id registration_type status position certificate_serial_number")
    .lean();

  const formattedEvents = registrations
    .filter((reg) => reg.event_id)
    .map((reg) => {
      const event = reg.event_id;
      return {
        registration_id: reg._id,
        event_id: event._id,
        event_name: event.event_name,
        date: event.date,
        time: event.time,
        venue: event.venue,
        category: event.category,
        event_type: event.event_type?.type || "individual",
        max_members: event.event_type?.max_members || null,
        registration_type: reg.registration_type?.type || "individual",
        status: reg.status || "not-marked", // "not-marked" | "present" | "absent"
        position: reg.position || 0,
        certificate_serial_number: reg.certificate_serial_number || 0,
        is_captain: reg.registration_type?.type === "team-captain",
      };
    });

  return res.status(200).json(
    new ApiResponse(
      formattedEvents,
      "Registered events fetched successfully"
    )
  );
});
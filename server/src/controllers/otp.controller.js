import { otpGenerator, verifyOtp } from "../utils/generator.js";
import { mailSender } from "../utils/mailSender.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/User.model.js";
import { Otp } from "../models/Otp.model.js";
import bcrypt from "bcrypt";

export const registerOtpSender = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  const normalizedUsername = username?.toLowerCase().trim();
  const normalizedEmail = email?.toLowerCase().trim();

  if (!normalizedUsername || !normalizedEmail || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const user = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });

  if (user) {
    if (
      user.username === normalizedUsername &&
      user.email !== normalizedEmail
    ) {
      throw new ApiError(409, "Username already taken.");
    }
    if (
      user.email === normalizedEmail &&
      user.username !== normalizedUsername
    ) {
      throw new ApiError(409, "Email already linked to another username.");
    }
    if (user.is_email_verified) {
      throw new ApiError(400, "Email already verified. Please login.");
    }

    const now = Date.now();
    const otpExpiryMs = 5 * 60 * 1000;

    const existingOtp = await Otp.findOne({ email: normalizedEmail }).lean();
    if (existingOtp) {
      const ageMs = now - new Date(existingOtp.createdAt).getTime();

      if (ageMs < otpExpiryMs) {
        const remainingMs = otpExpiryMs - ageMs;
        const remainingMinutes = Math.ceil(remainingMs / 60000);

        return res
          .status(200)
          .json(
            new ApiResponse(
              { remainingMinutes },
              "OTP already sent. Please check your email."
            )
          );
      }
    } else {
      const otp = otpGenerator();

      try {
        await Otp.create({
          email: normalizedEmail,
          otp,
          otp_type: "registration",
          createdAt: new Date(),
        });
      } catch (err) {
        console.error("❌ OTP document creation failed:", err.message);
        await User.deleteOne({
          email: normalizedEmail,
          is_email_verified: false,
        });
        throw new ApiError(500, "Failed to generate OTP. Please try again.");
      }

      try {
        await mailSender(
          normalizedUsername,
          normalizedEmail,
          otp,
          "registration"
        );
      } catch (err) {
        console.error("❌ OTP Mail Failed:", normalizedEmail, err.message);

        await Promise.allSettled([
          Otp.deleteOne({ email: normalizedEmail }),
          User.deleteOne({ email: normalizedEmail, is_email_verified: false }),
        ]);

        throw new ApiError(500, "Failed to send OTP. Please try again.");
      }

      return res
        .status(200)
        .json(
          new ApiResponse(
            null,
            "OTP sent successfully! Please verify your email."
          )
        );
    }
  }

  try {
    await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: password,
      role: "student",
      status: "pending",
      is_email_verified: false,
    });
  } catch (err) {
    console.error("❌ User creation failed:", err.message);
    if (err.errInfo?.details) {
      console.error(
        "🔍 Validation details:",
        JSON.stringify(err.errInfo.details, null, 2)
      );
    }
    throw new ApiError(500, "Failed to create user account. Please try again.");
  }

  const otp = otpGenerator();

  try {
    await Otp.create({
      email: normalizedEmail,
      otp,
      otp_type: "registration",
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("❌ OTP document creation failed:", err.message);
    await User.deleteOne({ email: normalizedEmail, is_email_verified: false });
    throw new ApiError(500, "Failed to generate OTP. Please try again.");
  }

  try {
    await mailSender(normalizedUsername, normalizedEmail, otp, "registration");
  } catch (err) {
    console.error("❌ OTP Mail Failed:", normalizedEmail, err.message);

    await Promise.allSettled([
      Otp.deleteOne({ email: normalizedEmail }),
      User.deleteOne({ email: normalizedEmail, is_email_verified: false }),
    ]);

    throw new ApiError(500, "Failed to send OTP. Please try again.");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(null, "OTP sent successfully! Please verify your email.")
    );
});

export const registerOtpVerifier = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();

  if (!normalizedEmail || !otp) {
    throw new ApiError(400, "Email and OTP are required.");
  }

  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const otpExpiryMs = 5 * 60 * 1000;
  const now = Date.now();

  const otpDoc = await Otp.findOne({
    email: normalizedEmail,
    otp_type: "registration",
  });

  if (!otpDoc) {
    throw new ApiError(400, "No OTP found. Please request a new one.");
  }

  const ageMs = now - new Date(otpDoc.createdAt).getTime();

  if (ageMs > otpExpiryMs) {
    await Otp.deleteOne({ email: normalizedEmail });
    throw new ApiError(400, "OTP expired. Please request a new one.");
  }

  const isValid = verifyOtp(String(otp).trim(), otpDoc.otp);

  if (!isValid) {
    const updated = await Otp.findOneAndUpdate(
      { email: normalizedEmail },
      { $inc: { attempts: 1 } },
      { new: true }
    );

    if (updated?.attempts >= 3) {
      await Otp.deleteOne({ email: normalizedEmail });

      throw new ApiError(
        400,
        "Too many invalid attempts. OTP expired. Please request a new one."
      );
    }

    throw new ApiError(
      400,
      `Invalid OTP. ${3 - (updated?.attempts || 0)} attempt(s) remaining.`
    );
  }

  const consumedOtp = await Otp.findByIdAndDelete(otpDoc._id);

  if (!consumedOtp) {
    throw new ApiError(
      400,
      "OTP already used or expired. Please request a new one."
    );
  }

  await User.updateOne(
    { email: normalizedEmail },
    { $set: { status: "active", is_email_verified: true } }
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        null,
        "OTP verified successfully. Please complete your profile!"
      )
    );
});

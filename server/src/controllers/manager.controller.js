import { Otp } from "../models/Otp.model.js";
import { User } from "../models/User.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createNewUser = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }
  const { user } = req;
  const { username, email, password, role } = req.body;
  const newUser = await User.create({
    username,
    email,
    password,
    role,
    is_email_verified: true,
    created_by: user._id,
  });
  return res
    .status(201)
    .json(new ApiResponse(newUser, "User created successfully!"));
});

// export const getAllProvisionalStudents =

export const deleteProvisonlUsers = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const { user } = req;

  const response = await User.deleteMany({ created_by: user._id });
  return res
    .status(200)
    .json(new ApiResponse(user._id, "Users deleted successfully!"));
});

export const viewAllOtps = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const allOTPs = await Otp.find({}).select(
    "-_id email otp otp_type attempts createdAt"
  );

  return res
    .status(200)
    .json(new ApiResponse(allOTPs, "All OTPs fetched successfully!"));
});

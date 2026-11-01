import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { formatDateTime, generateCredentials } from "../utils/generator.js";
import { User } from "../models/User.model.js";

export const createNewProvisionalStudent = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }
  const { user } = req;
  const { studentName } = req.body;
  const { username, email, password } = generateCredentials(studentName, true);

  const result = await User.create({
    username,
    email,
    password,
    is_provisional: true,
    created_by: user._id,
  });

  return res.status(201).json(
    new ApiResponse(
      {
        username,
        email,
        password,
        created_at: formatDateTime(result.createdAt),
        provisional_expires_at: formatDateTime(result.provisional_expires_at),
      },
      "New Provisional User created successfully!"
    )
  );
});

export const getAllProvisionalStudents = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }
  const { user } = req;

  const allProvisionalStudents = await User.find({
    is_provisional: true,
    created_by: user._id,
  })
    .select("username email createdAt provisional_expires_at")
    .lean();

  const foermattedStudents = allProvisionalStudents.map((student) => {
    return {
      username: student.username,
      email: student.email,
      created_at: formatDateTime(student.createdAt),
      provisional_expires_at: formatDateTime(student.provisional_expires_at),
    };
  });
  return res
    .status(200)
    .json(
      new ApiResponse(foermattedStudents, "All Provisional Users fetched successfully!")
    );
});

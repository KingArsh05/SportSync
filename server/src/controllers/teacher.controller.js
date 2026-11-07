import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { formatDateTime, generateCredentials } from "../utils/generator.js";
import { User } from "../models/User.model.js";

const roleAccessPoints = (role) => {
  if (role === "manager") return 4;
  if (role === "teacher") return 3;
  if (role === "admin") return 2;
  if (role === "student") return 1;
  return 0;
};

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
        status: result.status,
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

  const query =
    user.role === "teacher"
      ? { is_provisional: true, created_by: user._id }
      : user.role === "manager"
        ? { is_provisional: true }
        : null;

  if (!query) {
    throw new ApiError(403, "Access denied: insufficient privileges");
  }

  const allProvisionalStudents = await User.find(query)
    .select("username email status createdAt provisional_expires_at created_by")
    .populate("created_by", "username role")
    .lean();

  const formattedStudents = allProvisionalStudents.map((student) => {
    return {
      _id: student._id,
      username: student.username,
      email: student.email,
      status: student.status,
      created_at: formatDateTime(student.createdAt),
      provisional_expires_at: formatDateTime(student.provisional_expires_at),
      created_by: student.created_by
        ? {
            username: student.created_by.username,
            role: student.created_by.role,
          }
        : null,
    };
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        formattedStudents,
        "All Provisional Users fetched successfully!"
      )
    );
});

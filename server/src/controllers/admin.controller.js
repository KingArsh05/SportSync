import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";

const roleAccessPoints = (role) => {
  if (role === "manager") return 4;
  if (role === "teacher") return 3;
  if (role === "admin") return 2;
  if (role === "student") return 1;
  return 0;
};

export const getAllUsers = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const { user } = req;

  const allUsers = await User.find()
    .select(
      "-_id username email role status is_email_verified is_provisional created_by provisional_expires_at createdAt"
    )
    .populate("created_by", "-_id username")
    .lean();

  const filteredUsers = allUsers
    .filter(
      (fetchedUser) =>
        roleAccessPoints(fetchedUser?.role) <= roleAccessPoints(user?.role)
    )
    .map((fetchedUser) => {
      const userData = {
        username: fetchedUser.username,
        email: fetchedUser.email,
        role: fetchedUser.role,
        status: fetchedUser.status,
        is_email_verified: fetchedUser.is_email_verified,
        created_at: fetchedUser.createdAt,
      };

      if (fetchedUser.is_provisional) {
        userData.is_provisional = true;
        userData.created_by = fetchedUser.created_by;
        userData.provisional_expires_at = fetchedUser.provisional_expires_at;
      }

      return userData;
    });

  const data = {
    count: filteredUsers.length,
    filteredUsers,
  };

  return res
    .status(200)
    .json(new ApiResponse(data, "Users fetched successfully"));
});

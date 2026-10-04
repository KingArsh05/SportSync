import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const getCurrentUser = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const user = req.user;

  const userResponse = {
    username: user.username,
    email: user.email,
    role: user.role,
  };

  return res
    .status(200)
    .json(new ApiResponse(userResponse, "User fetched successfully"));
});

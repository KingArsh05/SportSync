import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { generateCredentials } from "../utils/generator.js";
import { User } from "../models/User.model.js";

export const handleGenerateStudentCredentials = asyncHandler(
  async (req, res) => {
    if (!req.user) {
      throw new ApiError(401, "Not authenticated");
    }
    const { newUsername } = req.body;
    const normalizedNewUsername = newUsername.toLowerCase().trim();

    const { generatedEmail, generatedPassword } = generateCredentials(
      normalizedNewUsername
    );

    try {
      await User.create({
        username: normalizedNewUsername,
        email: generatedEmail,
        password: generatedPassword,
        role: "student",
        status: "active",
        is_email_verified: true,
        is_provisional: true,
        created_by: req.user._id,
      });

      return res.status(201).json(
        new ApiResponse(
          201,
          {
            generatedEmail,
            generatedPassword,
          },
          "User created successfully"
        )
      );
    } catch (err) {
      console.error("❌ User creation failed:", err.message);
      if (err.errInfo?.details) {
        console.error(
          "🔍 Validation details:",
          JSON.stringify(err.errInfo.details, null, 2)
        );
      }
      throw new ApiError(
        500,
        "Failed to create user account. Please try again."
      );
    }
  }
);

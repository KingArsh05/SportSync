import { Session } from "../models/Session.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Cookie options based on environment
const isProduction = process.env.NODE_ENV === "production";
const cookieOptions = {
  httpOnly: true,
  signed: true,
  path: "/",
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
  ...(isProduction && { partitioned: true }),
};

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const existingSid = req.signedCookies?.sid;
  if (existingSid) {
    await Session.findByIdAndDelete(existingSid);
    res.clearCookie("sid", cookieOptions);
  }

  const normalizedEmail = email?.toLowerCase().trim();

  if (!normalizedEmail || !password) {
    throw new ApiError(400, "Email and password are required.");
  }

  // Single indexed query to MongoDB
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw new ApiError(401, "User does not exist. Signup to continue!");
  }

  if (!user.is_email_verified) {
    throw new ApiError(403, "Please verify your email before logging in.");
  }

  if (user.status !== "active") {
    throw new ApiError(
      403,
      "Your account is currently inactive. Contact Support Team"
    );
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  // Determine session limit and cookie duration based on role
  let sessionDuration;
  let sessionLimit;

  switch (user.role) {
    case "Manager":
      sessionLimit = 3;
      sessionDuration = 30 * 24 * 60 * 60 * 1000; // 30 days
      break;

    case "Admin":
      sessionLimit = 1;
      sessionDuration = 3 * 24 * 60 * 60 * 1000; // 3 days
      break;

    case "Teacher":
      sessionLimit = 1;
      sessionDuration = 7 * 24 * 60 * 60 * 1000; // 7 days
      break;

    case "Student":
    default:
      sessionLimit = 1;
      sessionDuration = 3 * 24 * 60 * 60 * 1000; // 3 days
      break;
  }

  // Automatically mark any expired sessions for this user as logged_out
  await Session.updateMany(
    {
      userId: user._id,
      status: "logged_in",
      expiresAt: { $lte: new Date() },
    },
    { status: "logged_out" }
  );

  // Fetch all still active (logged_in and not expired) sessions
  const allUserSessions = await Session.find({
    userId: user._id,
    status: "logged_in",
  }).sort({
    createdAt: 1,
  });

  // Invalidate oldest sessions if active count meets or exceeds the limit
  const excessCount = allUserSessions.length - sessionLimit + 1;
  if (excessCount > 0) {
    const sessionsToLogout = allUserSessions
      .slice(0, excessCount)
      .map((s) => s._id);

    await Session.updateMany(
      { _id: { $in: sessionsToLogout } },
      { status: "logged_out" }
    );
  }

  const expiresAt = new Date(Date.now() + sessionDuration);
  const session = await Session.create({
    userId: user._id,
    expiresAt,
  });

  res.cookie("sid", session.id, {
    ...cookieOptions,
    maxAge: sessionDuration,
  });

  const userResponse = {
    username: user.username,
    email: user.email,
    role: user.role,
  };

  return res
    .status(200)
    .json(new ApiResponse(userResponse, "Login successful!"));
});

export const logoutUser = asyncHandler(async (req, res) => {
  const { sid } = req.signedCookies;
  if (!sid) {
    throw new ApiError(401, "Not authenticated");
  }

  await Session.updateOne(
    { _id: sid, status: "logged_in" },
    { status: "logged_out" }
  );
  res.clearCookie("sid", cookieOptions);

  return res.status(200).json(new ApiResponse(null, "Logged out successfully"));
});

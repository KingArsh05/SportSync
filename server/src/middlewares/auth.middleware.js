import { Session } from "../models/Session.model.js";
import { User } from "../models/User.model.js";
import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { ApiError } from "../utils/ApiError.js";

export const checkAuth = async (req, res, next) => {
  try {
    const { sid } = req.signedCookies;

    if (!sid) {
      throw new ApiError(401, "Not logged in");
    }

    const session = await Session.findById(sid);

    if (!session) {
      res.clearCookie("sid", {
        httpOnly: true,
        signed: true,
        sameSite: "none",
        secure: true,
        path: "/",
      });

      throw new ApiError(401, "Session not found");
    }

    // If session is already logged out or has passed expiresAt, invalidate
    const isExpired = session.expiresAt && session.expiresAt <= new Date();
    if (session.status !== "logged_in" || isExpired) {
      if (session.status === "logged_in" && isExpired) {
        await Session.updateOne({ _id: sid }, { status: "logged_out" });
      }

      res.clearCookie("sid", {
        httpOnly: true,
        signed: true,
        sameSite: "none",
        secure: true,
        path: "/",
      });

      throw new ApiError(
        401,
        "Session expired or logged out. Please log in again."
      );
    }

    const user = await User.findOne({
      _id: session.userId,
      status: "active",
      $or: [
        {
          is_email_verified: true,
          is_provisional: false,
        },
        {
          is_email_verified: false,
          is_provisional: true,
        },
      ],
    })
      .select("-password")
      .lean();

    if (!user) {
      await Session.findByIdAndDelete(sid);
      res.clearCookie("sid", {
        httpOnly: true,
        signed: true,
        sameSite: "none",
        secure: true,
        path: "/",
      });
      throw new ApiError(401, "Account inactive, unverified, or not found");
    }

    req.user = user;

    return next();
  } catch (error) {
    return next(error);
  }
};

export const requireAdminAccess = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Unauthorized"));
  }

  if (
    req.user.role === "admin" ||
    req.user.role === "teacher" ||
    req.user.role === "manager"
  ) {
    return next();
  }

  return next(new ApiError(403, "Admin access required"));
};

export const requireTeacherAccess = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Unauthorized"));
  }

  if (req.user.role === "teacher" || req.user.role === "manager") {
    return next();
  }

  return next(new ApiError(403, "Teacher access required"));
};

export const requireNonTeacherAccess = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Unauthorized"));
  }

  if (req.user.role === "teacher") {
    return next(
      new ApiError(403, "Teachers are not allowed to perform this action.")
    );
  }

  return next();
};

export const requireManagerAccess = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Unauthorized"));
  }

  if (req.user.role === "manager") {
    return next();
  }

  return next(new ApiError(403, "Manager access required"));
};

export const requireCompletedProfile = async (req, res, next) => {
  try {
    const { user } = req;

    if (user.role === "student") {
      const isProvisionalExpired = Boolean(
        user.is_provisional &&
        (!user.provisional_expires_at ||
          Date.now() >= new Date(user.provisional_expires_at).getTime())
      );
      const profileExists = await AthleteProfile.exists({ user_id: user._id });
      if (!profileExists || isProvisionalExpired) {
        throw new ApiError(
          403,
          isProvisionalExpired
            ? "Profile Incomplete, Your provisional access has expired. Please update and verify your official college email and complete your profile to continue."
            : "Profile Incomplete, Please complete your athlete profile before accessing this resource."
        );
      }
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

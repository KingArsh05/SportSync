import { Otp } from "../models/Otp.model.js";
import { User } from "../models/User.model.js";
import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { Event } from "../models/Events.js";
import { RegisteredStudents } from "../models/RegisteredStudents.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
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

export const getAnalytics = asyncHandler(async (req, res) => {
  const { user } = req;
  if (!user) {
    throw new ApiError(401, "Not authenticated");
  }

  // Allow manager, teacher, and admin
  if (user.role !== "manager" && user.role !== "teacher" && user.role !== "admin") {
    throw new ApiError(403, "Access denied. Management role required.");
  }

  // Execute analytical aggregations concurrently
  const [
    totalUsersCount,
    usersByRole,
    genderAggregation,
    courseAggregation,
    yearAggregation,
    totalEnrollmentsCount,
    attendanceAggregation,
    positionAggregation,
    totalEventsCount,
    activeEventsCount,
    eventsByType,
    eventsByCategory,
    profileCompletionStats,
  ] = await Promise.all([
    // 1. Total registered accounts
    User.countDocuments(),

    // 2. User Roles breakdown
    User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    // 3. Gender Distribution (from AthleteProfile)
    AthleteProfile.aggregate([
      { $match: { gender: { $exists: true, $ne: null } } },
      { $group: { _id: "$gender", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    // 4. Participants by Course
    AthleteProfile.aggregate([
      { $match: { course: { $exists: true, $ne: null } } },
      { $group: { _id: "$course", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    // 5. Participants by Academic Year
    AthleteProfile.aggregate([
      { $match: { year: { $exists: true, $ne: null } } },
      { $group: { _id: "$year", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),

    // 6. Total event enrollments (from RegisteredStudents)
    RegisteredStudents.countDocuments(),

    // 7. Attendance Status Breakdown
    RegisteredStudents.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    // 8. Winners & Podium Positions (1st, 2nd, 3rd)
    RegisteredStudents.aggregate([
      { $match: { position: { $in: [1, 2, 3] } } },
      { $group: { _id: "$position", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),

    // 9. Total Events created
    Event.countDocuments(),

    // 10. Active Events currently enabled
    Event.countDocuments({ status: "active" }),

    // 11. Events by Classification Type (individual vs team)
    Event.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$event_type.type", "individual"] },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),

    // 12. Events by Category (Male, Female, Both)
    Event.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    // 13. Profile Completion stats
    Promise.all([
      AthleteProfile.countDocuments(),
      User.countDocuments({ role: "student" }),
    ]),
  ]);

  const [completedProfilesCount, totalStudentsCount] = profileCompletionStats;
  const incompleteProfilesCount = Math.max(
    0,
    totalStudentsCount - completedProfilesCount
  );

  const payload = {
    overview: {
      totalUsers: totalUsersCount,
      totalEvents: totalEventsCount,
      activeEvents: activeEventsCount,
      totalEnrollments: totalEnrollmentsCount,
    },
    genderDistribution: genderAggregation,
    attendanceStatus: attendanceAggregation,
    participantsByCourse: courseAggregation,
    participantsByYear: yearAggregation,
    eventsByType: eventsByType,
    eventsByCategory: eventsByCategory,
    userRoles: usersByRole,
    winners: positionAggregation,
    profileCompletion: {
      complete: completedProfilesCount,
      partial: 0,
      incomplete: incompleteProfilesCount,
      totalStudents: totalStudentsCount,
    },
  };

  return res
    .status(200)
    .json(new ApiResponse(payload, "Analytics fetched successfully!"));
});

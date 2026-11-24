import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { formatDateTime, generateCredentials } from "../utils/generator.js";
import { User } from "../models/User.model.js";
import { Event } from "../models/Events.js";
import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { RegisteredStudents } from "../models/RegisteredStudents.model.js";
import { generateEventAnnouncement } from "../services/ai.service.js";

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

export const generateEventAnnouncementPreview = asyncHandler(
  async (req, res) => {
    if (!req.user) {
      throw new ApiError(401, "Not authenticated");
    }

    const {
      event_name,
      description,
      event_type,
      event_level,
      event_date,
      event_time,
      venue,
      category,
    } = req.body;

    if (!event_name || !event_date || !event_time || !venue || !category) {
      throw new ApiError(
        400,
        "Missing required event details for announcement"
      );
    }

    const eventDateTime = new Date(`${event_date}T${event_time}:00+05:30`);
    if (Number.isNaN(eventDateTime.getTime())) {
      throw new ApiError(400, "Invalid event date or time format");
    }

    const announcementData = {
      event_name,
      description,
      event_type,
      event_level,
      event_date: new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }).format(eventDateTime),
      event_time,
      venue,
      category,
    };

    let announcement;
    try {
      announcement = await generateEventAnnouncement(announcementData);
    } catch (error) {
      console.error("Preview announcement generation failed:", error);
      throw new ApiError(
        503,
        "Unable to generate event announcement. Please try again."
      );
    }

    return res
      .status(200)
      .json(
        new ApiResponse({ announcement }, "Announcement generated successfully")
      );
  }
);

export const createNewEvent = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }

  const {
    event_name,
    description,
    event_type,
    event_level,
    event_date,
    event_time,
    venue,
    category,
    announcement: approvedAnnouncement,
  } = req.body;

  const existingEvent = await Event.findOne({ event_name });
  if (existingEvent) {
    throw new ApiError(409, "Event with this name already exists");
  }

  const eventDateTime = new Date(`${event_date}T${event_time}:00+05:30`);

  if (Number.isNaN(eventDateTime.getTime())) {
    throw new ApiError(400, "Invalid event date or time");
  }

  let finalAnnouncement = approvedAnnouncement;

  // Fallback: If no pre-approved announcement provided, generate on the fly
  if (!finalAnnouncement) {
    const announcementData = {
      event_name,
      description,
      event_type,
      event_level,
      event_date: new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }).format(eventDateTime),
      event_time,
      venue,
      category,
    };

    try {
      finalAnnouncement = await generateEventAnnouncement(announcementData);
    } catch (error) {
      console.error("Announcement generation failed:", error);
      throw new ApiError(
        503,
        "Unable to generate event announcement. Please try again."
      );
    }
  }

  const newlyAddedEvent = await Event.create({
    event_name,
    description,
    event_type,
    event_level,
    event_date: eventDateTime,
    event_time,
    venue,
    category,
    announcement: finalAnnouncement,
    announcement_generated_at: new Date(),
  });

  return res
    .status(201)
    .json(
      new ApiResponse(
        newlyAddedEvent,
        `Event ${event_name} created successfully!`
      )
    );
});

const toggleStatus = (status) => {
  if (status === "active") {
    return "inactive";
  } else {
    return "active";
  }
};

export const toggleEventVisibility = asyncHandler(async (req, res) => {
  const { event_id, currect_status } = req.body;
  await Event.findOneAndUpdate(
    { _id: event_id },
    {
      $set: {
        status: toggleStatus(currect_status),
      },
    }
  );
  return res
    .status(200)
    .json(new ApiResponse(null, "Event visisbility toggled successfully!"));
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const { event_id } = req.body;
  const { deletedCount } = await Event.deleteOne({ _id: event_id });
  if (!deletedCount) {
    throw new ApiError(404, "Event not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(null, "Event deleted successfully!"));
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const { user } = req;
  if (!user) {
    throw new ApiError(401, "Not authenticated");
  }

  // Teacher and Manager access only
  if (user.role !== "teacher" && user.role !== "manager") {
    throw new ApiError(403, "Access denied. Teacher or Manager role required.");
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

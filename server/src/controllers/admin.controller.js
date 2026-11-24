import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";
import { Event } from "../models/Events.js";
import { RegisteredStudents } from "../models/RegisteredStudents.model.js";
import { EventsConfig } from "../models/EventsConfig.js";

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

export const markStudentAttendance = asyncHandler(async (req, res) => {
  const { event_id, username } = req.body;

  if (!event_id) {
    throw new ApiError(400, "Event ID is required to mark attendance.");
  }
  if (!username || typeof username !== "string" || !username.trim()) {
    throw new ApiError(400, "Student username is required.");
  }

  const cleanUsername = username.trim().toLowerCase();

  // 1. Concurrently fetch the student User and Event to validate existence
  const [studentUser, event] = await Promise.all([
    User.findOne({ username: cleanUsername })
      .select("_id username role")
      .lean(),
    Event.findById(event_id).select("_id event_name status category").lean(),
  ]);

  if (!studentUser) {
    throw new ApiError(404, `Student with username "@${cleanUsername}" not found.`);
  }

  if (!event) {
    throw new ApiError(404, "Target event not found.");
  }

  // 2. Find registration in RegisteredStudents
  const registration = await RegisteredStudents.findOne({
    user_id: studentUser._id,
    event_id: event._id,
  });

  if (!registration) {
    throw new ApiError(
      404,
      `Student "@${studentUser.username}" is not registered for ${event.event_name}.`
    );
  }

  // 3. Check if already marked present
  if (registration.status === "present") {
    return res.status(200).json(
      new ApiResponse(
        {
          student_id: studentUser._id,
          username: studentUser.username,
          event_id: event._id,
          event_name: event.event_name,
          certificate_serial_number: registration.certificate_serial_number,
          status: "present",
          already_marked: true,
        },
        `Attendance already marked present for @${studentUser.username} in ${event.event_name}.`
      )
    );
  }

  // 4. Update status to present and assign certificate_serial_number using EventsConfig
  let assignedSerialNumber = registration.certificate_serial_number;

  if (!assignedSerialNumber || assignedSerialNumber === 0) {
    let config = await EventsConfig.findOne({ event_id: event._id });
    if (!config) {
      config = await EventsConfig.create({
        event_id: event._id,
        lastAssignedSerialNumber: 0,
        freeSerialNumbers: [],
      });
    }

    if (config.freeSerialNumbers && config.freeSerialNumbers.length > 0) {
      const freeNum = config.freeSerialNumbers[0];
      await EventsConfig.updateOne(
        { _id: config._id },
        { $pull: { freeSerialNumbers: freeNum } }
      );
      assignedSerialNumber = freeNum;
    } else {
      const updatedConfig = await EventsConfig.findOneAndUpdate(
        { event_id: event._id },
        { $inc: { lastAssignedSerialNumber: 1 } },
        { new: true, upsert: true }
      );
      assignedSerialNumber = updatedConfig.lastAssignedSerialNumber;
    }
  }

  registration.status = "present";
  registration.certificate_serial_number = assignedSerialNumber;
  await registration.save({ validateBeforeSave: true });

  return res.status(200).json(
    new ApiResponse(
      {
        student_id: studentUser._id,
        username: studentUser.username,
        event_id: event._id,
        event_name: event.event_name,
        certificate_serial_number: assignedSerialNumber,
        status: "present",
        already_marked: false,
      },
      `Attendance marked successfully for @${studentUser.username}!`
    )
  );
});

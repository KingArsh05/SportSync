import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";
import { Event } from "../models/Events.js";
import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { RegisteredStudents } from "../models/RegisteredStudents.model.js";
import { generateCertificatePDF } from "../utils/certificate.utils.js";

/**
 * Normalizes ObjectId or string
 */
const toIdString = (val) => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (val._id) return val._id.toString();
  return val.toString();
};

/**
 * GET /api/v1/user/certificates
 * Returns all earned certificates for current user whose attendance is marked 'present'
 */
export const getUserCertificates = asyncHandler(async (req, res) => {
  const { user } = req;
  if (!user) {
    throw new ApiError(401, "Not authenticated");
  }

  // 1. Fetch user's registrations where status === 'present'
  const presentRegistrations = await RegisteredStudents.find({
    user_id: user._id,
    status: "present",
  }).lean();

  if (presentRegistrations.length === 0) {
    return res.status(200).json(
      new ApiResponse(
        {
          certificates: [],
          totalCertificates: 0,
        },
        "No certificates available yet. Attendance must be marked present."
      )
    );
  }

  // 2. Load AthleteProfile
  const profile = await AthleteProfile.findOne({ user_id: user._id }).lean();

  // 3. Load Event details for each registration
  const eventIds = presentRegistrations.map((r) => r.event_id);
  const events = await Event.find({ _id: { $in: eventIds } }).lean();
  const eventMap = new Map();
  events.forEach((ev) => eventMap.set(toIdString(ev._id), ev));

  // 4. Build certificate cards
  const certificates = [];

  presentRegistrations.forEach((reg) => {
    const ev = eventMap.get(toIdString(reg.event_id));
    if (!ev) return;

    const eventName = ev.event_name;
    const eventType =
      ev.event_name?.toLowerCase().includes("jump") ||
      ev.event_name?.toLowerCase().includes("throw") ||
      ev.event_name?.toLowerCase().includes("put")
        ? "Field"
        : "Track";

    const baseCert = {
      eventId: toIdString(ev._id),
      eventName,
      eventType,
      category: ev.category || "General",
      eventLevel: ev.event_level || "Institute Level",
      eventDate: ev.event_date,
      venue: ev.venue || "Campus Grounds",
      certificateSerialNumber: reg.certificate_serial_number,
      position: reg.position || 0,
      registrationType: reg.registration_type?.type || "individual",
      studentName: profile?.full_name || user.username,
      crn: profile?.crn || "—",
      urn: profile?.urn || "—",
      course: profile?.course || "—",
      branch: profile?.branch || "—",
    };

    // If athlete won position 1, 2, or 3 -> Winner Certificate
    if (reg.position && reg.position > 0) {
      certificates.push({
        ...baseCert,
        type: "winner",
      });
    }

    // Participation Certificate is earned for all attended events
    certificates.push({
      ...baseCert,
      type: "participation",
    });
  });

  return res.status(200).json(
    new ApiResponse(
      {
        certificates,
        totalCertificates: certificates.length,
      },
      "Certificates fetched successfully"
    )
  );
});

/**
 * GET /api/v1/user/certificate/download/:eventId/:type
 * Downloads the student's certificate PDF (Accessible to Student, Admin, Teacher, Manager)
 */
export const downloadUserCertificate = asyncHandler(async (req, res) => {
  const { user } = req;
  const { eventId, type } = req.params; // "winner" | "participation"
  const targetStudentId = req.query.studentId || user._id;

  if (!user) {
    throw new ApiError(401, "Not authenticated");
  }

  // Find registration for the target student and event
  const registration = await RegisteredStudents.findOne({
    user_id: targetStudentId,
    event_id: eventId,
  }).lean();

  if (!registration) {
    throw new ApiError(404, "No registration found for this event");
  }

  if (registration.status !== "present") {
    throw new ApiError(403, "Certificate is only available once attendance is marked present");
  }

  if (type === "winner" && (!registration.position || registration.position === 0)) {
    throw new ApiError(400, "Winner certificate is only available for 1st, 2nd, or 3rd place");
  }

  // Fetch Event and Profile
  const [event, profile, studentUser] = await Promise.all([
    Event.findById(eventId).lean(),
    AthleteProfile.findOne({ user_id: targetStudentId }).lean(),
    User.findById(targetStudentId).select("username").lean(),
  ]);

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  const studentData = {
    full_name: profile?.full_name || studentUser?.username || "Student Athlete",
    father_name: profile?.father_name || "—",
    course: profile?.course || "B.Tech",
    branch: profile?.branch || "",
    crn: profile?.crn || "—",
    urn: profile?.urn || "—",
    gender: profile?.gender || "Male",
  };

  // Generate dynamic PDF
  const { pdfBytes, studentName, eventName } = await generateCertificatePDF({
    student: studentData,
    event,
    registration,
    type,
  });

  const safeFileName = `Certificate_${eventName.replace(/\s+/g, "_")}_${studentName.replace(/\s+/g, "_")}_${type}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${safeFileName}"`);
  return res.send(Buffer.from(pdfBytes));
});

/**
 * GET /api/v1/manager/certificate/preview/:eventId/:type
 * Returns PDF stream inline for in-browser preview modal (Manager Only)
 */
export const previewCertificatePDF = asyncHandler(async (req, res) => {
  const { eventId, type } = req.params;
  const targetStudentId = req.query.studentId || req.user._id;

  // Find registration
  const registration = await RegisteredStudents.findOne({
    user_id: targetStudentId,
    event_id: eventId,
  }).lean();

  if (!registration) {
    throw new ApiError(404, "No registration record found");
  }

  const [event, profile, studentUser] = await Promise.all([
    Event.findById(eventId).lean(),
    AthleteProfile.findOne({ user_id: targetStudentId }).lean(),
    User.findById(targetStudentId).select("username").lean(),
  ]);

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  const studentData = {
    full_name: profile?.full_name || studentUser?.username || "Student Athlete",
    father_name: profile?.father_name || "—",
    course: profile?.course || "B.Tech",
    branch: profile?.branch || "",
    crn: profile?.crn || "—",
    urn: profile?.urn || "—",
    gender: profile?.gender || "Male",
  };

  const { pdfBytes, studentName, eventName } = await generateCertificatePDF({
    student: studentData,
    event,
    registration,
    type,
  });

  const safeFileName = `Preview_${eventName.replace(/\s+/g, "_")}_${type}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="${safeFileName}"`);
  return res.send(Buffer.from(pdfBytes));
});

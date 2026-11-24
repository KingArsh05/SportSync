import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { Event } from "../models/Events.js";
import { RegisteredStudents } from "../models/RegisteredStudents.model.js";
import { AthleteProfile } from "../models/AthleteProfile.model.js";
import { User } from "../models/User.model.js";
import XLSX from "xlsx";

const toIdString = (val) => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (val._id) return val._id.toString();
  return val.toString();
};

const getStudentDisplayData = (reg, profileMap, userMap) => {
  const userId = toIdString(reg.user_id);
  const profile = profileMap.get(userId) || {};
  const user = userMap.get(userId) || (typeof reg.user_id === "object" ? reg.user_id : {});

  const fullName = profile.full_name || user.username || "—";
  const fatherName = profile.father_name || "—";
  const course = profile.course || "—";
  const branch = profile.branch || "—";
  const urn = profile.urn || "—";
  const crn = profile.crn || "—";
  const gender = profile.gender || "—";
  const phone = profile.phone || "—";
  const year = profile.year || "—";

  return {
    userId,
    fullName,
    fatherName,
    course,
    branch,
    courseBranch: course !== "—" && branch !== "—" ? `${course} - ${branch}` : course !== "—" ? course : branch,
    crn,
    urn,
    gender,
    phone,
    year,
    status: reg.status || "not-marked",
    position: reg.position || 0,
    regType: reg.registration_type?.type || "individual",
    certNo: reg.certificate_serial_number || 0,
  };
};


const autoFitColumns = (ws, maxCols = 15) => {
  const colWidths = [];
  for (let c = 0; c < maxCols; c++) {
    colWidths.push({ wch: 18 });
  }
  colWidths[0] = { wch: 6 };  // for S.No
  colWidths[1] = { wch: 14 }; // for CRN
  colWidths[2] = { wch: 16 }; // for URN
  colWidths[3] = { wch: 26 }; // for Full Name
  colWidths[4] = { wch: 22 }; // for Father's Name
  colWidths[5] = { wch: 28 }; // for Course & Branch
  colWidths[6] = { wch: 10 }; // for Year
  colWidths[7] = { wch: 10 }; // for Gender
  colWidths[8] = { wch: 15 }; // for Phone
  colWidths[9] = { wch: 14 }; // for Attendance
  ws["!cols"] = colWidths;
};


const generateExcelBuffer = (wb) => {
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
};


const sendExcelDownload = (res, buffer, fileName) => {
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  return res.send(buffer);
};


export const getExportPreviewData = asyncHandler(async (req, res) => {
  const [events, allProfiles, allUsers, allRegistrations] = await Promise.all([
    Event.find().sort({ event_name: 1 }).lean(),
    AthleteProfile.find().lean(),
    User.find({ role: "student" }).select("_id username email is_provisional").lean(),
    RegisteredStudents.find().lean(),
  ]);

  const profileMap = new Map();
  allProfiles.forEach((p) => {
    const uId = toIdString(p.user_id);
    if (uId) profileMap.set(uId, p);
  });

  const userMap = new Map();
  allUsers.forEach((u) => {
    const uId = toIdString(u._id);
    if (uId) userMap.set(uId, u);
  });

  const studentRegistrationsMap = new Map();
  allRegistrations.forEach((reg) => {
    const uId = toIdString(reg.user_id);
    if (!uId) return;

    if (!studentRegistrationsMap.has(uId)) {
      studentRegistrationsMap.set(uId, []);
    }
    studentRegistrationsMap.get(uId).push({
      registrationId: toIdString(reg._id),
      eventId: toIdString(reg.event_id),
      status: reg.status,
      position: reg.position,
      regType: reg.registration_type?.type,
      certNo: reg.certificate_serial_number,
    });
  });

  const studentsList = [];
  allProfiles.forEach((profile) => {
    const uId = toIdString(profile.user_id);
    const user = userMap.get(uId) || {};
    const regs = studentRegistrationsMap.get(uId) || [];

    studentsList.push({
      _id: uId,
      fullName: profile.full_name || user.username || "—",
      fatherName: profile.father_name || "—",
      course: profile.course || "—",
      branch: profile.branch || "—",
      crn: profile.crn || "—",
      urn: profile.urn || "—",
      gender: profile.gender || "—",
      year: profile.year || "—",
      phone: profile.phone || "—",
      registeredEvents: regs,
    });
  });


  studentsList.sort((a, b) => {
    const crnA = parseInt(a.crn, 10);
    const crnB = parseInt(b.crn, 10);
    if (!isNaN(crnA) && !isNaN(crnB)) return crnA - crnB;
    return (a.fullName || "").localeCompare(b.fullName || "");
  });

  return res.status(200).json(
    new ApiResponse(
      {
        events,
        students: studentsList,
        totalEvents: events.length,
        totalStudents: studentsList.length,
        totalRegistrations: allRegistrations.length,
      },
      "Export preview data fetched successfully"
    )
  );
});


export const exportAllEvents = asyncHandler(async (req, res) => {
  const [events, allProfiles, allUsers, allRegistrations] = await Promise.all([
    Event.find().sort({ event_name: 1 }).lean(),
    AthleteProfile.find().lean(),
    User.find().lean(),
    RegisteredStudents.find().lean(),
  ]);

  const profileMap = new Map();
  allProfiles.forEach((p) => {
    const uId = toIdString(p.user_id);
    if (uId) profileMap.set(uId, p);
  });

  const userMap = new Map();
  allUsers.forEach((u) => {
    const uId = toIdString(u._id);
    if (uId) userMap.set(uId, u);
  });

  const wb = XLSX.utils.book_new();

  const masterRosterRows = [
    ["ATHLETIC CHAMPIONSHIP — ALL REGISTERED STUDENTS MASTER ROSTER"],
    [`Generated Date: ${new Date().toLocaleString()}`],
    [],
    [
      "S.No",
      "Event Name",
      "Event Category",
      "CRN",
      "URN",
      "Full Name",
      "Father's Name",
      "Course & Branch",
      "Year",
      "Gender",
      "Phone",
      "Registration Type",
      "Attendance",
    ],
  ];

  const eventMap = new Map();
  events.forEach((ev) => eventMap.set(toIdString(ev._id), ev));

  allRegistrations.forEach((reg, idx) => {
    const data = getStudentDisplayData(reg, profileMap, userMap);
    const ev = eventMap.get(toIdString(reg.event_id)) || {};

    masterRosterRows.push([
      idx + 1,
      ev.event_name || "—",
      ev.category || "—",
      data.crn,
      data.urn,
      data.fullName,
      data.fatherName,
      data.courseBranch,
      data.year,
      data.gender,
      data.phone,
      data.regType,
      data.status === "present" ? "Present" : "Not Marked",
    ]);
  });

  const masterWs = XLSX.utils.aoa_to_sheet(masterRosterRows);
  autoFitColumns(masterWs, 13);
  XLSX.utils.book_append_sheet(wb, masterWs, "All Registered Students");

  events.forEach((ev, idx) => {
    const evId = toIdString(ev._id);
    const eventRegs = allRegistrations.filter((r) => toIdString(r.event_id) === evId);

    const isFieldEvent =
      ev.event_name?.toLowerCase().includes("jump") ||
      ev.event_name?.toLowerCase().includes("throw") ||
      ev.event_name?.toLowerCase().includes("put");

    const header = [
      "S.No",
      "CRN",
      "URN",
      "Full Name",
      "Father's Name",
      "Course & Branch",
      "Year",
      "Gender",
      "Phone",
      "Registration Type",
      "Attendance",
    ];

    if (isFieldEvent) {
      header.push("Attempt 1", "Attempt 2", "Attempt 3", "Best Mark", "Position");
    } else {
      header.push("Time/Score", "Position");
    }

    const rows = [
      [`Event: ${ev.event_name} (${ev.category})`],
      [`Level: ${ev.event_level || "Institute"} | Date: ${ev.event_date ? new Date(ev.event_date).toLocaleDateString() : "—"} | Time: ${ev.event_time || "—"}`],
      [`Venue: ${ev.venue || "Campus Grounds"} | Total Registered Athletes: ${eventRegs.length}`],
      [],
      header,
    ];

    if (eventRegs.length === 0) {
      rows.push(["—", "No students registered for this event yet"]);
    } else {
      eventRegs.forEach((reg, rIdx) => {
        const data = getStudentDisplayData(reg, profileMap, userMap);
        const row = [
          rIdx + 1,
          data.crn,
          data.urn,
          data.fullName,
          data.fatherName,
          data.courseBranch,
          data.year,
          data.gender,
          data.phone,
          data.regType,
          data.status === "present" ? "Present" : "Not Marked",
        ];

        if (isFieldEvent) {
          row.push("", "", "", "", data.position > 0 ? `${data.position}` : "—");
        } else {
          row.push("", data.position > 0 ? `${data.position}` : "—");
        }

        rows.push(row);
      });
    }

    const ws = XLSX.utils.aoa_to_sheet(rows);
    autoFitColumns(ws, isFieldEvent ? 16 : 13);
    const sheetName = `${idx + 1}. ${ev.event_name.replace(/[:\\/?*[\]]/g, "_")}`.slice(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  });

  const buffer = generateExcelBuffer(wb);
  const fileName = `Athletics_Registered_Students_${new Date().toISOString().split("T")[0]}.xlsx`;
  return sendExcelDownload(res, buffer, fileName);
});


export const exportSingleEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId).lean();
  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  const [allProfiles, allUsers, eventRegs] = await Promise.all([
    AthleteProfile.find().lean(),
    User.find().lean(),
    RegisteredStudents.find({ event_id: eventId }).lean(),
  ]);

  const profileMap = new Map();
  allProfiles.forEach((p) => {
    const uId = toIdString(p.user_id);
    if (uId) profileMap.set(uId, p);
  });

  const userMap = new Map();
  allUsers.forEach((u) => {
    const uId = toIdString(u._id);
    if (uId) userMap.set(uId, u);
  });

  const wb = XLSX.utils.book_new();

  const isFieldEvent =
    event.event_name?.toLowerCase().includes("jump") ||
    event.event_name?.toLowerCase().includes("throw") ||
    event.event_name?.toLowerCase().includes("put");

  const header = [
    "S.No",
    "CRN",
    "URN",
    "Full Name",
    "Father's Name",
    "Course & Branch",
    "Year",
    "Gender",
    "Phone",
    "Registration Type",
    "Attendance",
  ];

  if (isFieldEvent) {
    header.push("Attempt 1", "Attempt 2", "Attempt 3", "Best Mark", "Position");
  } else {
    header.push("Time/Score", "Position");
  }

  const rows = [
    [`Event: ${event.event_name}`],
    [`Category: ${event.category} | Classification: ${event.event_type?.type || "individual"} | Level: ${event.event_level || "Institute"}`],
    [`Date: ${event.event_date ? new Date(event.event_date).toLocaleDateString() : "—"} | Time: ${event.event_time || "—"} | Venue: ${event.venue || "Campus Grounds"}`],
    [`Total Registered Students: ${eventRegs.length}`],
    [],
    header,
  ];

  if (eventRegs.length === 0) {
    rows.push(["—", "No students registered for this event yet"]);
  } else {
    eventRegs.forEach((reg, idx) => {
      const data = getStudentDisplayData(reg, profileMap, userMap);
      const row = [
        idx + 1,
        data.crn,
        data.urn,
        data.fullName,
        data.fatherName,
        data.courseBranch,
        data.year,
        data.gender,
        data.phone,
        data.regType,
        data.status === "present" ? "Present" : "Not Marked",
      ];

      if (isFieldEvent) {
        row.push("", "", "", "", data.position > 0 ? `${data.position}` : "—");
      } else {
        row.push("", data.position > 0 ? `${data.position}` : "—");
      }

      rows.push(row);
    });
  }

  const ws = XLSX.utils.aoa_to_sheet(rows);
  autoFitColumns(ws, isFieldEvent ? 16 : 13);
  const cleanSheetName = event.event_name.replace(/[:\\/?*[\]]/g, "_").slice(0, 31);
  XLSX.utils.book_append_sheet(wb, ws, cleanSheetName);

  const buffer = generateExcelBuffer(wb);
  const cleanFileName = `${event.event_name.replace(/\s+/g, "_")}_Registered_Students_${new Date().toISOString().split("T")[0]}.xlsx`;
  return sendExcelDownload(res, buffer, cleanFileName);
});

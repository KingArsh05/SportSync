import { Router } from "express";
import {
  getCurrentUser,
  getAllUsers,
  getAthleteProfile,
  upsertAthleteProfile,
  requestEmailUpdateOtp,
  verifyAndUpdateEmail,
  getEvents,
  registerStudentInEventViaQR,
  registerStudentInEvent,
  getStudentRegisteredEvents,
} from "../controllers/user.controller.js";
import {
  getUserCertificates,
  downloadUserCertificate,
} from "../controllers/certificate.controller.js";
import {
  requireAdminAccess,
  requireCompletedProfile,
} from "../middlewares/auth.middleware.js";
import multer from "multer";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.route("/").get(requireAdminAccess, getAllUsers);

router.route("/profile").get(getCurrentUser);

router
  .route("/athlete-profile")
  .get(getAthleteProfile)
  .post(upload.single("photo"), upsertAthleteProfile);

router.route("/request-email-otp").post(requestEmailUpdateOtp);
router.route("/verify-email-otp").post(verifyAndUpdateEmail);

router.route("/events").get(requireCompletedProfile, getEvents);
router.route("/registered-events").get(requireCompletedProfile, getStudentRegisteredEvents);

router
.route("/event/register")
.post(requireCompletedProfile, registerStudentInEvent);
router.route("/event/register/qr").post(registerStudentInEventViaQR);

// Certificates (All students and admins can view earned certificates and download PDF)
router.route("/certificates").get(getUserCertificates);
router.route("/certificate/download/:eventId/:type").get(downloadUserCertificate);

export default router;

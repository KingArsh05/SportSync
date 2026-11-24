import { Router } from "express";
import {
  getCurrentUser,
  getAllUsers,
  getAthleteProfile,
  upsertAthleteProfile,
  requestEmailUpdateOtp,
  verifyAndUpdateEmail,
  getEvents,
  // registerStudentInEventViaQR,
  registerStudentInEvent,
} from "../controllers/user.controller.js";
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

router.route("/get-events").get(requireCompletedProfile, getEvents);

// router.route("/event/:eventId/registrations/qr").post(registerStudentInEventViaQR)
router
  .route("/event/:eventId/registrations")
  .post(requireCompletedProfile, registerStudentInEvent);

export default router;

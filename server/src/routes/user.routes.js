import { Router } from "express";
import {
  getCurrentUser,
  getAllUsers,
  athleteProfileDetails,
} from "../controllers/user.controller.js";
import { requireAdminAccess } from "../middlewares/auth.middleware.js";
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
  .post(upload.single("photo"), athleteProfileDetails);

export default router;

import { Router } from "express";
import {
  getAllUsers,
  markStudentAttendance,
} from "../controllers/admin.controller.js";

const router = Router();

router.route("/users").get(getAllUsers);
router.route("/attendance/mark").post(markStudentAttendance);

export default router;
import { Router } from "express";
import {
  checkAuth,
  requireTeacherAccess,
} from "../middlewares/auth.middleware.js";
import {
  createNewProvisionalStudent,
  getAllProvisionalStudents,
} from "../controllers/teacher.controller.js";

const router = Router();

router
  .route("/all-provisional-students")
  .get(checkAuth, requireTeacherAccess, getAllProvisionalStudents);
router
  .route("/create-new-provisional-student")
  .post(checkAuth, requireTeacherAccess, createNewProvisionalStudent);

export default router;

import { Router } from "express";
import { handleGenerateStudentCredentials } from "../controllers/teacher.controller.js";

const router = Router();

router.route("/register-new-student").post(handleGenerateStudentCredentials);

export default router;

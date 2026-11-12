import { Router } from "express";
import {
  createNewProvisionalStudent,
  getAllProvisionalStudents,
  createNewEvent,
  generateEventAnnouncementPreview,
  toggleEventVisibility
} from "../controllers/teacher.controller.js";

const router = Router();

router.route("/all-provisional-students").get(getAllProvisionalStudents);
router
  .route("/create-new-provisional-student")
  .post(createNewProvisionalStudent);

router.route("/create-event").post(createNewEvent);
router
  .route("/generate-event-announcement")
  .post(generateEventAnnouncementPreview);

router.route("/toggle-event-visibility").post(toggleEventVisibility);

export default router;

import { Router } from "express";
import {
  createNewProvisionalStudent,
  getAllProvisionalStudents,
  createNewEvent,
  generateEventAnnouncementPreview,
  toggleEventVisibility,
  deleteEvent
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

router.route("/event/toggle-visibility").patch(toggleEventVisibility);
router.route("/event/delete").delete(deleteEvent);

export default router;

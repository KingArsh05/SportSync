import { Router } from "express";
import {
  createNewProvisionalStudent,
  getAllProvisionalStudents,
  createNewEvent,
  generateEventAnnouncementPreview,
  toggleEventVisibility,
  deleteEvent,
  getAnalytics,
} from "../controllers/teacher.controller.js";
import {
  getExportPreviewData,
  exportAllEvents,
  exportSingleEvent,
} from "../controllers/export.controller.js";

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

router.route("/analytics").get(getAnalytics);

// Export Data (Teachers and Managers have access to exports and previews)
router.route("/export/preview").get(getExportPreviewData);
router.route("/export/excel/all").get(exportAllEvents);
router.route("/export/excel/event/:eventId").get(exportSingleEvent);

export default router;

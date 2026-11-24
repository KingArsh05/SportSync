import { Router } from "express";
import {
  createNewUser,
  deleteProvisonlUsers,
  viewAllOtps,
  getAnalytics,
} from "../controllers/manager.controller.js";
import {
  getExportPreviewData,
  exportAllEvents,
  exportSingleEvent,
} from "../controllers/export.controller.js";
import {
  previewCertificatePDF,
} from "../controllers/certificate.controller.js";

const router = Router();

router.route("/create-new-user").post(createNewUser);
router.route("/delete-all-provisional-students").delete(deleteProvisonlUsers);
router.route("/otp-management").get(viewAllOtps);
router.route("/analytics").get(getAnalytics);

// Export Routes (Teacher and Manager)
router.route("/export/preview").get(getExportPreviewData);
router.route("/export/excel/all").get(exportAllEvents);
router.route("/export/excel/event/:eventId").get(exportSingleEvent);

// Certificate Preview (Manager Only)
router.route("/certificate/preview/:eventId/:type").get(previewCertificatePDF);

export default router;

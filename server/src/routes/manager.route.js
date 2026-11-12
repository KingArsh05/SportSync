import { Router } from "express";
import {
  createNewUser,
  deleteProvisonlUsers,
  viewAllOtps
} from "../controllers/manager.controller.js";

const router = Router();

router.route("/create-new-user").post(createNewUser);
router.route("/delete-all-provisional-students").delete(deleteProvisonlUsers);

router.route("/otp-management").get(viewAllOtps)

export default router;

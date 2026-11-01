import { Router } from "express";
import {
  createNewUser,
  deleteProvisonlUsers,
} from "../controllers/manager.controller.js";

const router = Router();

router.route("/create-new-user").post(createNewUser);
router.route("/delete-all-provisional-students").delete(deleteProvisonlUsers);

export default router;

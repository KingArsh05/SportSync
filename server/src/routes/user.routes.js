import { Router } from "express";
import { getCurrentUser, getAllUsers } from "../controllers/user.controller.js";
import {
  checkAuth,
  requireAdminAccess,
} from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/profile").get(checkAuth, getCurrentUser);

router.route("/").get(checkAuth, requireAdminAccess, getAllUsers);

export default router;

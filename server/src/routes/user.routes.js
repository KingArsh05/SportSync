import { Router } from "express";
import { getCurrentUser } from "../controllers/user.controller.js";
import { checkAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/profile").get(checkAuth, getCurrentUser);

export default router;

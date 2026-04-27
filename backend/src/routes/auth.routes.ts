import { Router } from "express";
import * as ctrl from "../controllers/auth.controller";
import { authLimiter } from "../middleware/rateLimit.middleware";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.post("/register", authLimiter, ctrl.register);
router.post("/login", authLimiter, ctrl.login);
router.post("/anonymous", authLimiter, ctrl.anonymous);
router.post("/refresh", ctrl.refresh);
router.post("/logout", requireAuth, ctrl.logout);

export default router;

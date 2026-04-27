import { Router } from "express";
import * as ctrl from "../controllers/mood.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);
router.post("/", ctrl.createMood);
router.get("/history", ctrl.getHistory);
router.get("/insights", ctrl.getInsights);

export default router;

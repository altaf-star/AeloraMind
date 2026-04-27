import { Router } from "express";
import * as ctrl from "../controllers/checkin.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);
router.post("/start", ctrl.start);
router.post("/answer", ctrl.answer);
router.post("/:id/abandon", ctrl.abandon);
router.get("/recent", ctrl.recent);

export default router;

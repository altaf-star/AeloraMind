import { Router } from "express";
import * as ctrl from "../controllers/chat.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);
router.post("/send", ctrl.sendMessage);
router.get("/history", ctrl.getHistory);
router.delete("/history", ctrl.clearHistory);

export default router;

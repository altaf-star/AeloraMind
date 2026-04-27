import { Router } from "express";
import * as ctrl from "../controllers/crisis.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.post("/analyze", requireAuth, ctrl.analyze);
router.get("/helplines", ctrl.helplines);
router.get("/trusted-contact", requireAuth, ctrl.getTrustedContact);
router.put("/trusted-contact", requireAuth, ctrl.setTrustedContact);

export default router;

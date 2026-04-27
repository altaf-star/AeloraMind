import { Router } from "express";
import * as ctrl from "../controllers/journal.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);
router.post("/", ctrl.createEntry);
router.get("/", ctrl.listEntries);
router.get("/:id", ctrl.getEntry);
router.patch("/:id", ctrl.updateEntry);
router.delete("/:id", ctrl.deleteEntry);

export default router;

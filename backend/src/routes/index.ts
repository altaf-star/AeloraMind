import { Router } from "express";
import authRoutes from "./auth.routes";
import chatRoutes from "./chat.routes";
import moodRoutes from "./mood.routes";
import journalRoutes from "./journal.routes";
import crisisRoutes from "./crisis.routes";
import checkinRoutes from "./checkin.routes";

const router = Router();

router.get("/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

router.use("/auth", authRoutes);
router.use("/chat", chatRoutes);
router.use("/mood", moodRoutes);
router.use("/journal", journalRoutes);
router.use("/crisis", crisisRoutes);
router.use("/checkin", checkinRoutes);

export default router;

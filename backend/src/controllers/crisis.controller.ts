import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { assessCrisis, listHelplines } from "../services/crisis.service";
import { User } from "../models/User";
import { HttpError } from "../middleware/error.middleware";

const analyzeSchema = z.object({
  text: z.string().min(1).max(4000),
});

const trustedContactSchema = z.object({
  name: z.string().min(1).max(80),
  phone: z.string().max(40).optional(),
  email: z.string().email().optional(),
}).refine((v) => v.phone || v.email, { message: "phone or email is required" });

export async function analyze(req: Request, res: Response, next: NextFunction) {
  try {
    const { text } = analyzeSchema.parse(req.body);
    const result = await assessCrisis(text);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export function helplines(_req: Request, res: Response): void {
  res.json({ helplines: listHelplines() });
}

export async function setTrustedContact(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const contact = trustedContactSchema.parse(req.body);
    await User.updateOne({ _id: req.userId }, { $set: { trustedContact: contact } });
    res.json({ trustedContact: contact });
  } catch (err) {
    next(err);
  }
}

export async function getTrustedContact(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const user = await User.findById(req.userId).select("trustedContact").lean();
    res.json({ trustedContact: user?.trustedContact || null });
  } catch (err) {
    next(err);
  }
}

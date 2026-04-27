import { Schema, model, Document, Types } from "mongoose";

export interface IJournalEntry extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title?: string;
  content: string;            // stored encrypted
  source: "text" | "voice";
  detectedEmotion?: string;
  insights: string[];
  themes: string[];
  createdAt: Date;
  updatedAt: Date;
}

const JournalEntrySchema = new Schema<IJournalEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, trim: true },
    content: { type: String, required: true },
    source: { type: String, enum: ["text", "voice"], default: "text" },
    detectedEmotion: { type: String },
    insights: { type: [String], default: [] },
    themes: { type: [String], default: [] },
  },
  { timestamps: true },
);

JournalEntrySchema.index({ userId: 1, createdAt: -1 });

export const JournalEntry = model<IJournalEntry>("JournalEntry", JournalEntrySchema);

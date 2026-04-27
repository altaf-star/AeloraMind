import { Schema, model, Document, Types } from "mongoose";

export interface IMoodLog extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  moodScore: 1 | 2 | 3 | 4 | 5;
  emoji: string;
  note?: string;              // stored encrypted
  tags: string[];
  date: Date;                 // day-resolution timestamp (UTC midnight) for grouping
  createdAt: Date;
  updatedAt: Date;
}

const MoodLogSchema = new Schema<IMoodLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    moodScore: { type: Number, min: 1, max: 5, required: true },
    emoji: { type: String, required: true },
    note: { type: String },
    tags: { type: [String], default: [] },
    date: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

MoodLogSchema.index({ userId: 1, date: -1 });

export const MoodLog = model<IMoodLog>("MoodLog", MoodLogSchema);

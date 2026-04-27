import { Schema, model, Document, Types } from "mongoose";

export interface ICheckinTurn {
  questionId: string;
  questionPrompt: string;
  optionLabel: string;
  timestamp: Date;
}

export interface ICheckinSession extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  state: { scores: Record<string, number>; asked: string[]; outcomeHints: string[]; crisisFlag: boolean };
  turns: ICheckinTurn[];
  outcome?: {
    id: string;
    title: string;
    summary: string;
    suggestions: string[];
    cta?: { label: string; route: string };
    topThemes: string[];
  };
  status: "in_progress" | "completed" | "abandoned";
  startedAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TurnSchema = new Schema<ICheckinTurn>(
  {
    questionId: { type: String, required: true },
    questionPrompt: { type: String, required: true },
    optionLabel: { type: String, required: true },
    timestamp: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const CheckinSessionSchema = new Schema<ICheckinSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    state: {
      scores: { type: Schema.Types.Mixed, default: {} },
      asked: { type: [String], default: [] },
      outcomeHints: { type: [String], default: [] },
      crisisFlag: { type: Boolean, default: false },
    },
    turns: { type: [TurnSchema], default: [] },
    outcome: {
      id: String,
      title: String,
      summary: String,
      suggestions: [String],
      cta: { label: String, route: String },
      topThemes: [String],
    },
    status: { type: String, enum: ["in_progress", "completed", "abandoned"], default: "in_progress" },
    startedAt: { type: Date, default: () => new Date() },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

CheckinSessionSchema.index({ userId: 1, startedAt: -1 });

export const CheckinSession = model<ICheckinSession>("CheckinSession", CheckinSessionSchema);

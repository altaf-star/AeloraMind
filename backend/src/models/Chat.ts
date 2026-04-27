import { Schema, model, Document, Types } from "mongoose";

export type ChatSender = "user" | "assistant" | "system";

export interface IChatMessage {
  _id?: Types.ObjectId;
  sender: ChatSender;
  content: string;            // stored encrypted
  emotion?: string;
  crisisLevel?: "none" | "low" | "moderate" | "high";
  timestamp: Date;
}

export interface IChat extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  messages: IChatMessage[];
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IChatMessage>(
  {
    sender: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
    emotion: { type: String },
    crisisLevel: { type: String, enum: ["none", "low", "moderate", "high"] },
    timestamp: { type: Date, default: () => new Date() },
  },
  { _id: true },
);

const ChatSchema = new Schema<IChat>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    messages: { type: [MessageSchema], default: [] },
    lastMessageAt: { type: Date, default: () => new Date(), index: true },
  },
  { timestamps: true },
);

export const Chat = model<IChat>("Chat", ChatSchema);

import { Schema, model, Document, Types } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
  _id: Types.ObjectId;
  email?: string;
  passwordHash?: string;
  anonymous: boolean;
  deviceToken?: string;
  displayName?: string;
  trustedContact?: { name: string; phone?: string; email?: string };
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, lowercase: true, trim: true, sparse: true, unique: true },
    passwordHash: { type: String },
    anonymous: { type: Boolean, default: false },
    deviceToken: { type: String, sparse: true, index: true },
    displayName: { type: String, trim: true },
    trustedContact: {
      name: String,
      phone: String,
      email: { type: String, lowercase: true },
    },
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
);

UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidate, this.passwordHash);
};

UserSchema.statics.hashPassword = async function (plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
};

export const User = model<IUser>("User", UserSchema);

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

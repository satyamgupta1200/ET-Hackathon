import mongoose, { Schema, Document } from "mongoose";

export interface IChatMessage {
  role: "user" | "assistant";
  content: string;
  sources: string[];
  timestamp: Date;
}

export interface IChatSession extends Document {
  userId: mongoose.Types.ObjectId; // User reference
  messages: IChatMessage[];
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema = new Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true },
  sources: { type: [String], default: [] },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const ChatSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    messages: { type: [ChatMessageSchema], default: [] },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const ChatSession = mongoose.model<IChatSession>("ChatSession", ChatSessionSchema);

import { Response, NextFunction, RequestHandler } from "express";
import { ChatSession } from "../models/ChatSession.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { riskEngineClient } from "../services/riskEngineClient.js";
import mongoose from "mongoose";

export const sendMessage: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { sessionId, message } = req.body;
  if (!message) {
    return next(new AppError("Message is required", 400));
  }

  const userId = req.user!.id;
  const userRole = req.user!.role;

  let session;
  if (sessionId) {
    session = await ChatSession.findById(sessionId);
  }

  if (!session) {
    session = await ChatSession.create({
      userId: new mongoose.Types.ObjectId(userId),
      messages: []
    });
  }

  // Get last 50 messages of session history for context
  const history = session.messages.slice(-50).map((msg) => ({
    role: msg.role,
    content: msg.content
  }));

  // Proxy call to AI Engine
  const result = await riskEngineClient.proxyChat(userId, userRole, message, history);

  // Append user message and AI reply to session
  session.messages.push({
    role: "user",
    content: message,
    sources: [],
    timestamp: new Date()
  });

  session.messages.push({
    role: "assistant",
    content: result.reply,
    sources: result.sources || [],
    timestamp: new Date()
  });

  await session.save();

  res.status(200).json({
    success: true,
    data: {
      sessionId: session._id,
      reply: result.reply,
      sources: result.sources || []
    }
  });
});

export const getSessionHistory: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { sessionId } = req.params;
  const session = await ChatSession.findById(sessionId);
  if (!session) {
    return next(new AppError("Chat session not found", 404));
  }
  res.status(200).json({ success: true, data: session });
});

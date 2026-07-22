import { Response, NextFunction, RequestHandler } from "express";
import { Permit } from "../models/Permit.js";
import { PermitStatus } from "shared-types";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { validatePermitTransition } from "../services/permitStateMachine.js";
import { riskEngineClient } from "../services/riskEngineClient.js";
import { logAudit } from "../utils/auditLogger.js";
import mongoose from "mongoose";

export const getPermits: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { type, status, zone } = req.query;
  const query: any = { isArchived: false };

  if (type) query.type = type;
  if (status) query.status = status;
  if (zone) query.zoneId = zone;

  const permits = await Permit.find(query).populate("requesterId zoneId");
  res.status(200).json({ success: true, data: permits });
});

export const getPermitById: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const permit = await Permit.findById(req.params.id).populate("requesterId zoneId");
  if (!permit || permit.isArchived) {
    return next(new AppError("Permit not found", 404));
  }
  res.status(200).json({ success: true, data: permit });
});

export const createPermit: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { type, zoneId, checklist, validFrom, validTo, attachments } = req.body;

  const permit = await Permit.create({
    type,
    requesterId: new mongoose.Types.ObjectId(req.user!.id),
    zoneId,
    checklist,
    status: PermitStatus.DRAFT,
    validFrom: new Date(validFrom),
    validTo: new Date(validTo),
    attachments
  });

  res.status(201).json({ success: true, data: permit });
});

export const updatePermit: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const permit = await Permit.findById(req.params.id);
  if (!permit || permit.isArchived) {
    return next(new AppError("Permit not found", 404));
  }

  if (permit.status !== PermitStatus.DRAFT) {
    return next(new AppError("Can only modify DRAFT permits", 400));
  }

  const { checklist, validFrom, validTo, attachments } = req.body;
  if (checklist !== undefined) permit.checklist = checklist;
  if (validFrom !== undefined) permit.validFrom = new Date(validFrom);
  if (validTo !== undefined) permit.validTo = new Date(validTo);
  if (attachments !== undefined) permit.attachments = attachments;

  await permit.save();
  res.status(200).json({ success: true, data: permit });
});

export const submitPermit: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const permit = await Permit.findById(req.params.id);
  if (!permit || permit.isArchived) {
    return next(new AppError("Permit not found", 404));
  }

  // Set to PENDING_APPROVAL status as requested (validate state transition)
  validatePermitTransition(permit.status, PermitStatus.PENDING);

  permit.status = PermitStatus.PENDING;
  await permit.save();

  const permitId = permit._id.toString();

  // Start async compliance check (don't await)
  (async () => {
    try {
      // Build details payload for compliance agent mapping
      const result = await riskEngineClient.checkPermitCompliance(permit.toObject());
      await Permit.findByIdAndUpdate(permitId, { complianceCheckResult: result });
      
      // Emit socket event to alerts namespace or global sockets
      try {
        const { getIO } = await import("../sockets/index.js");
        const io = getIO();
        io.of("/alerts").emit("permit:compliance-ready", { permitId, result });
      } catch (ioErr) {
        console.error("[PERMIT COMPLIANCE] Socket broadcast warning:", ioErr);
      }
      
      console.log(`[PERMIT COMPLIANCE] Async compliance check complete for Permit ${permitId}`);
    } catch(e) {
      console.error('[PERMIT COMPLIANCE] Error executing compliance analysis:', e);
    }
  })();

  res.status(200).json({ 
    success: true, 
    data: { 
      status: 'PENDING_APPROVAL', 
      message: 'Compliance check in progress' 
    } 
  });
});

export const approvePermit: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const permit = await Permit.findById(req.params.id);
  if (!permit || permit.isArchived) {
    return next(new AppError("Permit not found", 404));
  }

  validatePermitTransition(permit.status, PermitStatus.APPROVED);

  const before = permit.toObject();
  const { comment } = req.body;

  permit.status = PermitStatus.APPROVED;
  permit.approvalChain.push({
    approverId: new mongoose.Types.ObjectId(req.user!.id),
    decision: "APPROVED",
    comment,
    decidedAt: new Date()
  });

  await permit.save();

  // Audit log permit approval
  await logAudit({
    actorId: req.user!.id,
    action: "PERMIT_APPROVE",
    entityType: "Permit",
    entityId: permit._id.toString(),
    before,
    after: permit.toObject(),
    ipAddress: req.ip
  });

  res.status(200).json({ success: true, data: permit });
});

export const rejectPermit: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const permit = await Permit.findById(req.params.id);
  if (!permit || permit.isArchived) {
    return next(new AppError("Permit not found", 404));
  }

  validatePermitTransition(permit.status, PermitStatus.REJECTED);

  const before = permit.toObject();
  const { comment } = req.body;

  permit.status = PermitStatus.REJECTED;
  permit.approvalChain.push({
    approverId: new mongoose.Types.ObjectId(req.user!.id),
    decision: "REJECTED",
    comment,
    decidedAt: new Date()
  });

  await permit.save();

  // Audit log permit rejection
  await logAudit({
    actorId: req.user!.id,
    action: "PERMIT_REJECT",
    entityType: "Permit",
    entityId: permit._id.toString(),
    before,
    after: permit.toObject(),
    ipAddress: req.ip
  });

  res.status(200).json({ success: true, data: permit });
});

export const closePermit: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const permit = await Permit.findById(req.params.id);
  if (!permit || permit.isArchived) {
    return next(new AppError("Permit not found", 404));
  }

  validatePermitTransition(permit.status, PermitStatus.CLOSED);

  permit.status = PermitStatus.CLOSED;
  await permit.save();

  res.status(200).json({ success: true, data: permit });
});

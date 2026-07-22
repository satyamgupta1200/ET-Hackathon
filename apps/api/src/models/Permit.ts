import mongoose, { Schema, Document } from "mongoose";
import { PermitStatus } from "shared-types";

export enum PermitType {
  HOT_WORK = "HOT_WORK",
  CONFINED_SPACE = "CONFINED_SPACE",
  WORKING_AT_HEIGHT = "WORKING_AT_HEIGHT",
  ELECTRICAL = "ELECTRICAL"
}

export interface IApprovalDecision {
  approverId: mongoose.Types.ObjectId;
  decision: "APPROVED" | "REJECTED";
  comment?: string;
  decidedAt: Date;
}

export interface IPermitChecklistItem {
  item: string;
  checked: boolean;
}

export interface IPermit extends Document {
  type: PermitType;
  requesterId: mongoose.Types.ObjectId;
  zoneId: mongoose.Types.ObjectId;
  checklist: IPermitChecklistItem[];
  status: PermitStatus;
  approvalChain: IApprovalDecision[];
  validFrom: Date;
  validTo: Date;
  attachments: string[];
  complianceCheckResult?: Record<string, any>;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ApprovalDecisionSchema = new Schema({
  approverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  decision: { type: String, enum: ["APPROVED", "REJECTED"], required: true },
  comment: { type: String },
  decidedAt: { type: Date, default: Date.now }
}, { _id: false });

const ChecklistItemSchema = new Schema({
  item: { type: String, required: true },
  checked: { type: Boolean, default: false }
}, { _id: false });

const PermitSchema = new Schema(
  {
    type: { type: String, enum: Object.values(PermitType), required: true },
    requesterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    zoneId: { type: Schema.Types.ObjectId, ref: "Zone", required: true },
    checklist: { type: [ChecklistItemSchema], default: [] },
    status: {
      type: String,
      enum: Object.values(PermitStatus),
      default: PermitStatus.PENDING
    },
    approvalChain: { type: [ApprovalDecisionSchema], default: [] },
    validFrom: { type: Date, required: true },
    validTo: {
      type: Date,
      required: true,
      validate: {
        validator: function(this: IPermit, value: Date) {
          return this.validFrom < value;
        },
        message: "validTo must be greater than validFrom"
      }
    },
    attachments: { type: [String], default: [] },
    complianceCheckResult: { type: Schema.Types.Mixed },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Permit = mongoose.model<IPermit>("Permit", PermitSchema);

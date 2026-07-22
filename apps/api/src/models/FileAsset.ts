import mongoose, { Schema, Document } from "mongoose";

export interface IFileAsset extends Document {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
  category: string; // e.g. "evidence", "profile_pic", "permit_attachments"
  uploadedBy: mongoose.Types.ObjectId; // User reference
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FileAssetSchema = new Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    category: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const FileAsset = mongoose.model<IFileAsset>("FileAsset", FileAssetSchema);

import { Response, NextFunction, RequestHandler, Request } from "express";
import multer, { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { FileAsset } from "../models/FileAsset.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import mongoose from "mongoose";

const UPLOAD_ROOT = "./uploads";

const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    const category = req.body.category || "general";
    const date = new Date();
    const yyyymm = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const dir = path.join(UPLOAD_ROOT, category, yyyymm);
    
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const ext = path.extname(file.originalname);
    const uuid = crypto.randomUUID();
    cb(null, `${uuid}${ext}`);
  }
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  const allowedMimetypes = ["image/jpeg", "image/png", "image/webp", "video/mp4"];
  if (!allowedMimetypes.includes(file.mimetype)) {
    return cb(new AppError("INVALID_FILE_TYPE", 400));
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024
  }
});

export const handleFileUpload: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const multerReq = req as any;
  if (!multerReq.file) {
    return next(new AppError("No file uploaded", 400));
  }

  const { mimetype, size, filename, originalname, path: filePath } = multerReq.file;
  const category = req.body.category || "general";

  const isImage = mimetype.startsWith("image/");
  if (isImage && size > 10 * 1024 * 1024) {
    fs.unlinkSync(filePath);
    return next(new AppError("Image size exceeds 10MB limit", 400));
  }

  const assetUrl = `/uploads/${category}/${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}/${filename}`;

  const asset = await FileAsset.create({
    filename,
    originalName: originalname,
    mimetype,
    size,
    url: assetUrl,
    category,
    uploadedBy: new mongoose.Types.ObjectId(req.user!.id)
  });

  res.status(201).json({
    success: true,
    data: {
      url: asset.url,
      assetId: asset._id
    }
  });
});

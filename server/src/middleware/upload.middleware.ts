import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import { env } from "../config/env";

export type UploadKind = "avatars" | "book-covers";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB

// Same convention every upload "kind" follows — uploads/<kind>/, random filename, image-only,
// size-capped. v2's PDF uploads reuse this with their own kind/filter/size cap.
export function createImageUploadMiddleware(kind: UploadKind): multer.Multer {
  const destination = path.join(env.uploadsDir, kind);
  fs.mkdirSync(destination, { recursive: true });

  const storage = multer.diskStorage({
    destination,
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIME_TYPES[file.mimetype] ?? path.extname(file.originalname);
      cb(null, `${uuidv4()}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME_TYPES[file.mimetype]) {
        cb(new Error("Only JPEG, PNG, or WebP images are allowed"));
        return;
      }
      cb(null, true);
    },
  });
}

export function publicUploadUrl(kind: UploadKind, filename: string): string {
  return `/uploads/${kind}/${filename}`;
}

export function uploadedFilePath(publicUrl: string): string {
  const relativePath = publicUrl.replace(/^\/uploads\//, "");
  return path.join(env.uploadsDir, relativePath);
}

import fs from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/error.middleware";
import { publicUploadUrl } from "../middleware/upload.middleware";

const MAX_THEME_LENGTH = 20;
const MAX_FONT_LENGTH = 30;
const MAX_DISPLAY_NAME_LENGTH = 100;

function toPublicUser(user: {
  id: number;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  themePreference: string;
  fontPreference: string;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    themePreference: user.themePreference,
    fontPreference: user.fontPreference,
    createdAt: user.createdAt,
  };
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId } });
  res.json(toPublicUser(user));
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  const { displayName, themePreference, fontPreference } = req.body as {
    displayName?: string;
    themePreference?: string;
    fontPreference?: string;
  };

  if (displayName !== undefined && displayName.length > MAX_DISPLAY_NAME_LENGTH) {
    throw new AppError(400, `Display name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer`);
  }
  if (themePreference !== undefined && (themePreference.trim().length === 0 || themePreference.length > MAX_THEME_LENGTH)) {
    throw new AppError(400, `Theme preference must be 1-${MAX_THEME_LENGTH} characters`);
  }
  if (fontPreference !== undefined && (fontPreference.trim().length === 0 || fontPreference.length > MAX_FONT_LENGTH)) {
    throw new AppError(400, `Font preference must be 1-${MAX_FONT_LENGTH} characters`);
  }

  const user = await prisma.user.update({
    where: { id: req.userId },
    data: {
      ...(displayName !== undefined && { displayName: displayName.trim() || null }),
      ...(themePreference !== undefined && { themePreference: themePreference.trim() }),
      ...(fontPreference !== undefined && { fontPreference: fontPreference.trim() }),
    },
  });

  res.json(toPublicUser(user));
}

export async function uploadAvatar(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    throw new AppError(400, "No image file was uploaded");
  }

  const previous = await prisma.user.findUniqueOrThrow({ where: { id: req.userId } });

  const user = await prisma.user.update({
    where: { id: req.userId },
    data: { avatarUrl: publicUploadUrl("avatars", req.file.filename) },
  });

  if (previous.avatarUrl) {
    const previousPath = path.join(__dirname, "../..", previous.avatarUrl);
    fs.unlink(previousPath, () => {});
  }

  res.json(toPublicUser(user));
}

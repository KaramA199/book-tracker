import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { hashPassword, comparePassword } from "../utils/password";
import { signToken } from "../utils/jwt";
import { AppError } from "../middleware/error.middleware";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function toPublicUser(user: {
  id: number;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  themePreference: string;
  fontPreference: string;
}) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    themePreference: user.themePreference,
    fontPreference: user.fontPreference,
  };
}

export async function signup(req: Request, res: Response): Promise<void> {
  const { email, password, displayName } = req.body as {
    email?: string;
    password?: string;
    displayName?: string;
  };

  if (!email || !EMAIL_REGEX.test(email)) {
    throw new AppError(400, "A valid email is required");
  }
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "An account with this email already exists");
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, passwordHash, displayName: displayName?.trim() || null },
  });

  const token = signToken({ userId: user.id });
  res.status(201).json({ token, user: toPublicUser(user) });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await comparePassword(password, user.passwordHash))) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = signToken({ userId: user.id });
  res.json({ token, user: toPublicUser(user) });
}

export async function logout(_req: Request, res: Response): Promise<void> {
  // Stateless JWT — nothing to invalidate server-side, client just discards the token.
  res.status(204).send();
}

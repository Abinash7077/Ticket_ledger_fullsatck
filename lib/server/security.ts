import crypto from "crypto";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
import config from "./config";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(plain: string, stored: string | undefined): boolean {
  if (!stored || typeof stored !== "string" || !stored.includes(":")) {
    return false;
  }
  const [salt, hashHex] = stored.split(":");
  const hashBuffer = Buffer.from(hashHex, "hex");
  const suppliedHashBuffer = crypto.scryptSync(plain, salt, 64);
  if (hashBuffer.length !== suppliedHashBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, suppliedHashBuffer);
}

export function createAccessToken(email: string): string {
  return jwt.sign({ sub: email }, config.jwtSecret, {
    expiresIn: `${config.jwtExpireMinutes}m`,
  });
}

// Returns the authenticated user's email, or null if the request has no
// valid bearer token. Route handlers call this instead of Express middleware.
export function getUserEmail(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, config.jwtSecret) as { sub?: string };
    return payload?.sub || null;
  } catch {
    return null;
  }
}

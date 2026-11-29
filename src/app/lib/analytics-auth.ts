import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

export function canViewAnalytics(authorization: string | null) {
  const user = process.env.REVIEWBLIND_ANALYTICS_USER;
  const password = process.env.REVIEWBLIND_ANALYTICS_PASSWORD;
  if (!user || user.includes(":") || !password || password.length < 24 || !authorization) return false;
  const match = /^Basic ([a-z0-9+/]+={0,2})$/i.exec(authorization);
  if (!match || match[1].length > 2048) return false;
  const hash = (value: Buffer | string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(Buffer.from(match[1], "base64")), hash(`${user}:${password}`));
}
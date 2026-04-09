import { createHmac, randomBytes } from "crypto";

/** Cookie name for Google Calendar OAuth CSRF state */
export const GCAL_OAUTH_STATE_COOKIE = "gcal_oauth_state";

export function buildOAuthStateToken(): string {
  const raw = randomBytes(16).toString("hex");
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  const sig = createHmac("sha256", secret).update(raw).digest("hex");
  return `${raw}.${sig}`;
}

export function verifyOAuthStateToken(token: string): boolean {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) return false;
  const idx = token.lastIndexOf(".");
  if (idx <= 0) return false;
  const raw = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  if (!raw || !sig) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  return sig === expected;
}

import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { decrypt } from "@/lib/crypto";
import { buildOAuthStateToken, GCAL_OAUTH_STATE_COOKIE } from "@/lib/oauth-state";

/**
 * GET /api/auth/google — start OAuth 2.0 flow (requires NextAuth session).
 */
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json({ message: "Google OAuth is not configured" }, { status: 500 });
  }

  let stateToken: string;
  try {
    stateToken = buildOAuthStateToken();
  } catch {
    return NextResponse.json({ message: "Server misconfiguration" }, { status: 500 });
  }

  const oauth2Client = new OAuth2Client(clientId, clientSecret, redirectUri);
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/calendar.events",
      "https://www.googleapis.com/auth/calendar.readonly",
    ],
    state: stateToken,
  });

  const res = NextResponse.redirect(authUrl);
  res.cookies.set(GCAL_OAUTH_STATE_COOKIE, stateToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  return res;
}

/**
 * DELETE /api/auth/google — disconnect Google Calendar (requires NextAuth session).
 */
export async function DELETE() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const row = await db.googleCalendarConfig.findFirst();
  if (row) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;
    if (clientId && clientSecret && redirectUri) {
      try {
        const refreshToken = decrypt(row.encryptedRefreshToken);
        const client = new OAuth2Client(clientId, clientSecret, redirectUri);
        await client.revokeToken(refreshToken).catch(() => {});
      } catch {
        /* ignore revoke / decrypt errors */
      }
    }
    await db.googleCalendarConfig.deleteMany({});
  }

  return NextResponse.json({ ok: true });
}

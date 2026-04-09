import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { google } from "googleapis";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { GCAL_OAUTH_STATE_COOKIE, verifyOAuthStateToken } from "@/lib/oauth-state";

/**
 * GET /api/auth/google/callback — OAuth redirect handler (requires NextAuth session).
 */
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const stateParam = searchParams.get("state");
  const oauthError = searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(
      new URL(`/settings?error=${encodeURIComponent(oauthError)}`, req.url),
    );
  }

  if (!code || !stateParam) {
    return NextResponse.json({ message: "Missing code or state" }, { status: 400 });
  }

  const cookieState = req.cookies.get(GCAL_OAUTH_STATE_COOKIE)?.value;
  if (!cookieState || cookieState !== stateParam || !verifyOAuthStateToken(stateParam)) {
    return NextResponse.json({ message: "Invalid OAuth state" }, { status: 400 });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json({ message: "Google OAuth is not configured" }, { status: 500 });
  }

  let encAccess: string;
  let encRefresh: string;
  let expiry: Date;
  let calendarId: string;
  let scopeStr: string;

  try {
    const oauth2Client = new OAuth2Client(clientId, clientSecret, redirectUri);
    const { tokens } = await oauth2Client.getToken(code);
    if (!tokens.access_token) {
      return NextResponse.json({ message: "No access token from Google" }, { status: 400 });
    }
    if (!tokens.refresh_token) {
      return NextResponse.json(
        { message: "No refresh token — revoke app access in Google Account and try again with prompt=consent" },
        { status: 400 },
      );
    }

    oauth2Client.setCredentials(tokens);
    const calendarApi = google.calendar({ version: "v3", auth: oauth2Client });
    const listRes = await calendarApi.calendarList.list({});
    const items = listRes.data.items ?? [];
    const primary = items.find((i) => i.primary) ?? items[0];
    calendarId = primary?.id ?? "primary";

    scopeStr = (tokens.scope ?? "").toString();
    expiry = tokens.expiry_date ? new Date(tokens.expiry_date) : new Date(Date.now() + 3_600_000);

    encAccess = encrypt(tokens.access_token);
    encRefresh = encrypt(tokens.refresh_token);
  } catch (e) {
    console.error("[Google OAuth callback] Token exchange failed:", e);
    return NextResponse.json({ message: "Failed to complete Google connection" }, { status: 500 });
  }

  const existing = await db.googleCalendarConfig.findFirst();
  if (existing) {
    await db.googleCalendarConfig.update({
      where: { id: existing.id },
      data: {
        encryptedAccessToken: encAccess,
        encryptedRefreshToken: encRefresh,
        accessTokenExpiresAt: expiry,
        calendarId,
        scope: scopeStr,
      },
    });
  } else {
    await db.googleCalendarConfig.create({
      data: {
        encryptedAccessToken: encAccess,
        encryptedRefreshToken: encRefresh,
        accessTokenExpiresAt: expiry,
        calendarId,
        scope: scopeStr,
      },
    });
  }

  const res = NextResponse.redirect(new URL("/settings?connected=true", req.url));
  res.cookies.delete(GCAL_OAUTH_STATE_COOKIE);
  return res;
}

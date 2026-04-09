import { google } from "googleapis";
import { OAuth2Client } from "google-auth-library";
import { db } from "@/lib/db";
import { encrypt, decrypt } from "@/lib/crypto";
import type { BookingRecord } from "@/types";

async function clearGoogleConfigOnAuthFailure(): Promise<void> {
  try {
    await db.googleCalendarConfig.deleteMany({});
  } catch (e) {
    console.error("[Google Calendar] Failed to clear config after auth error:", e);
  }
}

function isInvalidGrantError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /invalid_grant|Invalid Credentials|401/i.test(msg);
}

/**
 * Loads encrypted tokens from DB, returns an OAuth2 client + calendarId.
 * Registers a `tokens` listener to persist refreshed access tokens.
 */
export async function getAuthorizedClient(): Promise<{
  client: OAuth2Client;
  calendarId: string;
  configId: string;
} | null> {
  const row = await db.googleCalendarConfig.findFirst();
  if (!row) return null;

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    console.error("[Google Calendar] Missing GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, or GOOGLE_REDIRECT_URI");
    return null;
  }

  let accessToken: string;
  let refreshToken: string;
  try {
    accessToken = decrypt(row.encryptedAccessToken);
    refreshToken = decrypt(row.encryptedRefreshToken);
  } catch (e) {
    console.error("[Google Calendar] Token decrypt failed:", e);
    return null;
  }

  const client = new OAuth2Client(clientId, clientSecret, redirectUri);
  client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
    expiry_date: row.accessTokenExpiresAt.getTime(),
  });

  client.on("tokens", async (tokens) => {
    if (!tokens.access_token || !tokens.expiry_date) return;
    try {
      await db.googleCalendarConfig.update({
        where: { id: row.id },
        data: {
          encryptedAccessToken: encrypt(tokens.access_token),
          accessTokenExpiresAt: new Date(tokens.expiry_date),
        },
      });
    } catch (e) {
      console.error("[Google Calendar] Failed to persist refreshed access token:", e);
    }
  });

  return { client, calendarId: row.calendarId, configId: row.id };
}

function toDateString(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().split("T")[0];
}

function buildEventResource(booking: BookingRecord) {
  const dateStr = toDateString(booking.preferredDate);
  return {
    summary: `${booking.sessionType} — ${booking.firstName} ${booking.lastName}`,
    description: [
      `Package: ${booking.packageId}`,
      `Contact: ${booking.contactNumber}`,
      `Source: ${booking.source}`,
      `Token: ${booking.token}`,
    ].join("\n"),
    start: { date: dateStr },
    end: { date: dateStr },
    colorId: "5",
  };
}

export async function createCalendarEvent(booking: BookingRecord): Promise<string | null> {
  const authResult = await getAuthorizedClient();
  if (!authResult) return null;

  try {
    const calendar = google.calendar({ version: "v3", auth: authResult.client });
    const res = await calendar.events.insert({
      calendarId: authResult.calendarId,
      requestBody: buildEventResource(booking),
    });
    return res.data.id ?? null;
  } catch (err) {
    console.error("[Google Calendar] createCalendarEvent failed:", err);
    if (isInvalidGrantError(err)) await clearGoogleConfigOnAuthFailure();
    return null;
  }
}

export async function updateCalendarEvent(eventId: string, booking: BookingRecord): Promise<void> {
  const authResult = await getAuthorizedClient();
  if (!authResult) return;

  try {
    const calendar = google.calendar({ version: "v3", auth: authResult.client });
    await calendar.events.update({
      calendarId: authResult.calendarId,
      eventId,
      requestBody: buildEventResource(booking),
    });
  } catch (err) {
    console.error("[Google Calendar] updateCalendarEvent failed:", err);
    if (isInvalidGrantError(err)) await clearGoogleConfigOnAuthFailure();
  }
}

export async function deleteCalendarEvent(eventId: string): Promise<void> {
  const authResult = await getAuthorizedClient();
  if (!authResult) return;

  try {
    const calendar = google.calendar({ version: "v3", auth: authResult.client });
    await calendar.events.delete({
      calendarId: authResult.calendarId,
      eventId,
    });
  } catch (err) {
    console.error("[Google Calendar] deleteCalendarEvent failed:", err);
    if (isInvalidGrantError(err)) await clearGoogleConfigOnAuthFailure();
  }
}

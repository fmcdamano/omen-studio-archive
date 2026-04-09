import { db } from "@/lib/db";
import GoogleCalendarConnect from "@/components/settings/GoogleCalendarConnect";
import SettingsSection from "@/components/settings/SettingsSection";
import type { GoogleQueryFlag } from "@/components/settings/GoogleCalendarConnect";

export const metadata = {
  title: "Settings — Omen Studio Archive",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const row = await db.googleCalendarConfig.findFirst();

  let queryFlag: GoogleQueryFlag = null;
  if (searchParams.connected === "true") queryFlag = "connected";
  else if (searchParams.disconnected === "true") queryFlag = "disconnected";
  else if (searchParams.error) queryFlag = "error";

  const errorRaw = searchParams.error;
  const errorMessage =
    typeof errorRaw === "string" ? decodeURIComponent(errorRaw) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111] dark:text-[#F5F5F5]">Settings</h1>
        <p className="text-sm text-[#666666] dark:text-[#888888] mt-1">
          Integrations and preferences for your archive.
        </p>
      </div>

      <SettingsSection
        title="Google Calendar"
        description="Connect your business Google account to create and update calendar events from bookings."
      >
        <GoogleCalendarConnect
          initialConnected={!!row}
          initialCalendarId={row?.calendarId}
          initialConnectedAt={row?.connectedAt.toISOString()}
          queryFlag={queryFlag}
          errorMessage={errorMessage}
        />
      </SettingsSection>
    </div>
  );
}

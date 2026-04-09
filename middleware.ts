export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: [
    /*
     * Protect all routes except:
     * - /login (public auth page)
     * - /api/auth/** (NextAuth internal routes)
     * - /_next/** (Next.js internals)
     * - /favicon.ico, static files
     */
    "/((?!login|api/auth|api/bookings/ingest|api/webhooks/facebook-booking|_next/static|_next/image|favicon.ico).*)",
  ],
};

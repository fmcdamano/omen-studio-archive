"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { FolderOpen, Upload, LayoutDashboard, LogOut, CalendarDays, Settings } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sessions", label: "Sessions", icon: FolderOpen },
  { href: "/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/upload", label: "Upload", icon: Upload },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#0F0F0F] border-b border-[#E5E5E5] dark:border-[#2A2A2A]">
      <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
        {/* Wordmark */}
        <Link
          href="/"
          className="font-serif text-lg font-bold tracking-[0.25em] text-[#111111] dark:text-[#F5F5F5] uppercase hover:text-[#F59E0B] transition-colors"
        >
          {/* {COPY: studio wordmark, uppercase, serif, max 6 chars} */}
          OMEN
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-sm transition-colors",
                  active
                    ? "bg-[#F59E0B]/10 text-[#F59E0B]"
                    : "text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] hover:bg-[#F0F0F0] dark:hover:bg-[#1A1A1A]"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right side: theme toggle + settings + sign out */}
        <div className="flex items-center gap-1">
          <ThemeToggle />

          <Link
            href="/settings"
            aria-label="Settings"
            className={cn(
              "flex items-center justify-center p-2 rounded-[8px] text-sm transition-colors",
              pathname.startsWith("/settings")
                ? "bg-[#F59E0B]/10 text-[#F59E0B]"
                : "text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] hover:bg-[#F0F0F0] dark:hover:bg-[#1A1A1A]",
            )}
          >
            <Settings className="h-4 w-4" />
          </Link>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            aria-label="Sign out"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-sm text-[#666666] dark:text-[#888888] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}

"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      toast.error("Invalid email or password.");
    } else {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-[#F9F9F9] dark:bg-[#0F0F0F] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Studio wordmark */}
        <div className="text-center mb-10">
          <h1 className="font-serif text-4xl font-bold tracking-[0.3em] text-[#111111] dark:text-[#F5F5F5] uppercase">
            {/* {COPY: studio wordmark, serif display, letter-spaced, single word} */}
            OMEN
          </h1>
          <p className="mt-2 text-[#666666] dark:text-[#888888] text-sm tracking-widest uppercase">
            Studio Archive
          </p>
        </div>

        {/* Login card */}
        <div className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-[12px] p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs text-[#666666] dark:text-[#888888] uppercase tracking-widest mb-2"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white dark:bg-[#0F0F0F] border border-[#D4D4D4] dark:border-[#2A2A2A] rounded-[8px] px-4 py-3 text-sm text-[#111111] dark:text-[#F5F5F5] placeholder-[#666666] dark:placeholder-[#888888] focus:outline-none focus:border-[#F59E0B] transition-colors"
                placeholder="you@omenstudio.ph"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs text-[#666666] dark:text-[#888888] uppercase tracking-widest mb-2"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white dark:bg-[#0F0F0F] border border-[#D4D4D4] dark:border-[#2A2A2A] rounded-[8px] px-4 py-3 text-sm text-[#111111] dark:text-[#F5F5F5] placeholder-[#666666] dark:placeholder-[#888888] focus:outline-none focus:border-[#F59E0B] transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-50 disabled:cursor-not-allowed text-[#0F0F0F] font-semibold rounded-[8px] px-4 py-3 text-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

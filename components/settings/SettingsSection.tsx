import type { ReactNode } from "react";

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/**
 * Card-style section for the Settings page.
 */
export default function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <section className="rounded-[8px] border border-[#E5E5E5] dark:border-[#2A2A2A] bg-white dark:bg-[#1A1A1A] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E5E5E5] dark:border-[#2A2A2A]">
        <h2 className="text-base font-semibold text-[#111111] dark:text-[#F5F5F5]">{title}</h2>
        {description ? (
          <p className="text-sm text-[#666666] dark:text-[#888888] mt-1">{description}</p>
        ) : null}
      </div>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}

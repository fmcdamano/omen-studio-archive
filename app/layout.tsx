import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Omen Studio Archive",
  description: "Private photo session archive for Omen Photo Studio",
};

// Applied synchronously before first paint to prevent a flash of the wrong theme.
// Reads localStorage; defaults to 'dark' if no preference is stored.
const themeScript = `
(function() {
  var theme = localStorage.getItem('theme');
  if (theme === 'light') {
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans bg-[#F9F9F9] dark:bg-[#0F0F0F] text-[#111111] dark:text-[#F5F5F5]">
        {children}
        <Toaster
          theme="system"
          position="bottom-right"
          toastOptions={{
            classNames: {
              toast:
                "bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] text-[#111111] dark:text-[#F5F5F5]",
            },
          }}
        />
      </body>
    </html>
  );
}

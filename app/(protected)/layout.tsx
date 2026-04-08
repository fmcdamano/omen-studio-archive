import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import NavBar from "@/components/shared/NavBar";
import UploadQueuePanel from "@/components/upload/UploadQueuePanel";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9] dark:bg-[#0F0F0F]">
      <NavBar />
      <main className="flex-1 max-w-[1200px] mx-auto w-full px-6 py-8">
        {children}
      </main>
      <UploadQueuePanel />
    </div>
  );
}

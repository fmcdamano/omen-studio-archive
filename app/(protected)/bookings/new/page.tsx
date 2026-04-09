import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ManualBookingForm from "@/components/bookings/ManualBookingForm";

export const metadata = {
  title: "Add Booking — Omen Studio Archive",
};

export default function NewBookingPage() {
  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <Link
          href="/bookings"
          className="inline-flex items-center gap-1.5 text-sm text-[#666666] dark:text-[#888888] hover:text-[#111111] dark:hover:text-[#F5F5F5] transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Bookings
        </Link>
        <h1 className="text-2xl font-semibold text-[#111111] dark:text-[#F5F5F5]">Add Booking</h1>
        <p className="text-sm text-[#666666] dark:text-[#888888] mt-1">
          Manually record a Messenger or walk-in booking.
        </p>
      </div>

      <ManualBookingForm />
    </div>
  );
}

import Link from "next/link";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  message: string;
  action?: {
    label: string;
    href: string;
  };
}

export default function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      {/* {IMAGE: empty state illustration, abstract minimal archive/folder motif, 120x120} */}
      <Inbox className="h-12 w-12 text-[#D4D4D4] dark:text-[#3A3A3A]" strokeWidth={1.5} />
      <p className="text-sm text-[#666666] dark:text-[#888888]">{message}</p>
      {action && (
        <Link
          href={action.href}
          className="text-sm text-[#F59E0B] hover:underline"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

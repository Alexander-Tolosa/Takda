// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import { PlusCircle } from "lucide-react";

// The landing page's one action. It opens the live map, where filing starts.
export function FileReportLink({ label, className = "" }: { label: string; className?: string }) {
  return (
    <Link href="/board" className={`btn btn-primary ${className}`}>
      <PlusCircle aria-hidden="true" size={20} />
      {label}
    </Link>
  );
}

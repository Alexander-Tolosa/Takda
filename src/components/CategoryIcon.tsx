// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import { Construction, CircleHelp, Droplets, Lightbulb, Trash2, Waves, Zap, type LucideIcon } from "lucide-react";
import type { ReportCategory } from "@/lib/schemas/report";

const ICONS: Record<ReportCategory, LucideIcon> = {
  pothole: Construction,
  streetlight: Lightbulb,
  drainage: Waves,
  garbage: Trash2,
  electrical: Zap,
  water: Droplets,
  other: CircleHelp,
};

// Decorative: the category name is always written next to the icon.
export function CategoryIcon({ category, size = 20 }: { category: ReportCategory; size?: number }) {
  const Icon = ICONS[category];
  return <Icon aria-hidden="true" size={size} strokeWidth={2} />;
}

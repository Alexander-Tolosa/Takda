// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import type { ReportCategory, ReportStatus } from "@/lib/schemas/report";

// One report on the map. The first six fields are the shared contract (ReportMap callers pass only
// those); the rest let the city map name a pin and fill its report card.
export type MapPin = {
  id: string;
  lat: number;
  lng: number;
  status: ReportStatus;
  title: string;
  href: string;
  /** Server age in seconds. Without it a pin shows its seal only, no register. */
  age_seconds?: number;
  category?: ReportCategory;
  /** The barangay name. */
  place?: string;
  /** "Held by ..." text, already translated. */
  holder?: string;
  confirmations?: number;
};

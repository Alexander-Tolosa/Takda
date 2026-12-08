// FEATURE: public-board | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import { MapScreen } from "@/components/map/MapScreen";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["board.title"] };

// The live clock map, with the list folded away on a phone so the map leads. ?view=list is the plain
// list without the map, for slow networks and old computers.
export default function PublicBoardPage({ searchParams }: { searchParams: Promise<{ barangay?: string; status?: string; view?: string }> }) {
  return <MapScreen searchParams={searchParams} />;
}

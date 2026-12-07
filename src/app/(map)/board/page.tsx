// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import { MapScreen } from "@/components/map/MapScreen";

// The same screen as the home map, opened with the list showing. ?view=list is the plain list
// without the map, for slow networks and old computers.
export default function PublicBoardPage({ searchParams }: { searchParams: Promise<{ barangay?: string; status?: string; view?: string }> }) {
  return <MapScreen searchParams={searchParams} basePath="/board" home={false} />;
}

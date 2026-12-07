// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import { MapScreen } from "@/components/map/MapScreen";

// The front door is the live map itself: every open report counting, with the map leading.
export default function HomePage({ searchParams }: { searchParams: Promise<{ barangay?: string; status?: string; view?: string }> }) {
  return <MapScreen searchParams={searchParams} basePath="/" home />;
}

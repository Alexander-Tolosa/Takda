// FEATURE: public-board | OWNER: Nizon | STATUS: built
import { NotFoundPanel } from "@/components/NotFoundPanel";

// notFound() inside this group renders within the group's layout, which already draws the shell.
export default function NotFound() {
  return <NotFoundPanel />;
}

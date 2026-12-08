// FEATURE: public-board | OWNER: Nizon | STATUS: built
import { NotFoundMessage } from "@/components/NotFoundMessage";

// notFound() inside this group renders within the group's layout, which already draws the shell.
export default function StaffNotFound() {
  return <NotFoundMessage href="/staff" label="staff.back" body="detail.notFound" />;
}

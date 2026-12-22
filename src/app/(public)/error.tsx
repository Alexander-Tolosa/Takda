"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
// Renders inside this group's layout, which already draws the header and the menu.
import { ErrorMessage, type ErrorPageProps } from "@/components/ErrorMessage";

export default function PublicError(props: ErrorPageProps) {
  return <ErrorMessage {...props} href="/board" />;
}

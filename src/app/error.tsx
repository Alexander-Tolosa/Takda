"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
// Catches what the route groups' own error pages cannot: a failure in a group's layout.
import { ErrorMessage, type ErrorPageProps } from "@/components/ErrorMessage";

export default function RootError(props: ErrorPageProps) {
  return (
    <main id="main">
      <ErrorMessage {...props} href="/" />
    </main>
  );
}

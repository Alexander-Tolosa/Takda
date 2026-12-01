import type { ReactNode } from "react";

export const metadata = { title: "Takda", description: "A public response clock for civic reports in Iloilo City." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// Only the origin: the photos come from the project's public bucket.
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : "";

// What a page may load. Scripts stay 'unsafe-inline' because Next.js writes inline scripts and a
// per-request nonce would make every page dynamic; notes are never rendered as HTML (React escapes).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: https://tile.openstreetmap.org ${supabase}`.trim(),
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  // Photos are resized to about 1280 px in the browser first, but base64 adds a third.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Report addresses stay on this site. OpenStreetMap's tile rules need the origin at least.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // The report form needs the camera and the location. Nothing else is used.
          { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=(), payment=(), usb=()" },
        ],
      },
    ];
  },
};

export default config;

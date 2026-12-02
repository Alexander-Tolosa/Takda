import type { NextConfig } from "next";

const config: NextConfig = {
  // Photos are resized to about 1280 px in the browser first, but base64 adds a third.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default config;

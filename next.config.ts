import type { NextConfig } from "next";
import withPWA from "@ducanh2912/next-pwa";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  cacheComponents: true,
  outputFileTracingIncludes: {
    "/*": ["./content/blogs/*.md"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
      },
    ],
  },
};

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");
const withNextPwa = withPWA({
  dest: "public",
  register: true,
  scope: "/",
  sw: "sw.js",
  dynamicStartUrl: true,
  publicExcludes: ["!firebase-messaging-sw.js"],
});

export default withNextPwa(withNextIntl(nextConfig));

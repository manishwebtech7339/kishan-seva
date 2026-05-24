import type { MetadataRoute } from "next";

import { absoluteUrl, getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/hi", "/en", "/hi/marketplace", "/en/marketplace", "/hi/marketplace/*", "/en/marketplace/*"],
        disallow: [
          "/api/",
          "/auth/",
          "/hi/auth/",
          "/en/auth/",
          "/home",
          "/hi/home",
          "/en/home",
          "/my-shops/",
          "/hi/my-shops/",
          "/en/my-shops/",
          "/profile/",
          "/hi/profile/",
          "/en/profile/",
          "/transactions/",
          "/hi/transactions/",
          "/en/transactions/",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: getSiteUrl(),
  };
}

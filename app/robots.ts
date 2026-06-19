import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/hi", "/en", "/hi/blogs", "/en/blogs", "/hi/blogs/*", "/en/blogs/*", "/hi/marketplace", "/en/marketplace", "/hi/marketplace/*", "/en/marketplace/*"],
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
  };
}

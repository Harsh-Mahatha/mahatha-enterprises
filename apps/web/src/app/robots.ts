import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/login", "/sitemap.xml", "/icon.png", "/favicon.ico", "/apple-icon.png"],
      disallow: "/",
    },
    sitemap: "https://zittbooks.in/sitemap.xml",
  };
}

import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

// Everything public may be crawled, including by AI search engines.
// /admin is left out here as well as marked noindex on the page.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

import type { MetadataRoute } from "next";
import { siteOrigin } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  return origin
    ? ["/", "/recruiter"].map((path) => ({ url: new URL(path, origin).href }))
    : [];
}

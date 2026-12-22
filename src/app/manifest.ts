import type { MetadataRoute } from "next";
import { siteDescription, siteTitle } from "@/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteTitle,
    short_name: "BeastVJ OS",
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#111a30",
    theme_color: "#111a30",
    icons: [
      {
        src: "/icons/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}

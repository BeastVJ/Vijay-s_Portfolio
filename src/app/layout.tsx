import type { Metadata, Viewport } from "next";
import { roles } from "@/data/profile";
import { siteDescription, siteOrigin, siteTitle } from "@/data/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteOrigin(),
  title: { default: siteTitle, template: "%s | BeastVJ OS" },
  description: siteDescription,
  applicationName: "BeastVJ OS",
  keywords: roles,
  icons: {
    icon: [
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: "website",
    siteName: "BeastVJ OS",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = { themeColor: "#111a30" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import { name } from "./profile";

export const siteTitle = `${name} | BeastVJ OS`;
export const siteDescription =
  "Vijay Singh Bisht’s interactive developer portfolio. Explore full-stack projects, machine learning work, experience, and résumé.";

export function siteOrigin(): URL | undefined {
  const candidate =
    process.env.SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "");
  try {
    const url = new URL(candidate);
    if (url.protocol === "https:" || url.protocol === "http:")
      return new URL(url.origin);
  } catch {
    // Local development can run without a configured public origin.
  }
}

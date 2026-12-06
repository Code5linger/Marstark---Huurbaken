import type { MetadataRoute } from "next";
import { href, locales, pageKeys } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return pageKeys.flatMap((page) =>
    locales.map((locale) => ({
      url: `${SITE_URL}${href(locale, page)}`,
      changeFrequency: "monthly" as const,
      priority: page === "home" ? 1 : page === "request" ? 0.9 : 0.6,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}${href(l, page)}`])) },
    })),
  );
}

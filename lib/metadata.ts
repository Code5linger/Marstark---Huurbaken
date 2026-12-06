import type { Metadata } from "next";
import { getDictionary, href, locales, type Locale, type PageKey } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export function pageMetadata(locale: Locale, page: PageKey): Metadata {
  const dict = getDictionary(locale);
  const { title, description } = dict.meta[page];
  const languages = Object.fromEntries(locales.map((l) => [l, href(l, page)]));
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: href(locale, page),
      languages: { ...languages, "x-default": href("nl", page) },
    },
    openGraph: {
      type: "website",
      siteName: dict.meta.siteName,
      title,
      description,
      url: `${SITE_URL}${href(locale, page)}`,
      locale: locale === "nl" ? "nl_NL" : "en_GB",
      alternateLocale: locale === "nl" ? "en_GB" : "nl_NL",
    },
  };
}

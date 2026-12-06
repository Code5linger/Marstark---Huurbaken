import nl from "@/messages/nl.json";
import en from "@/messages/en.json";

export type Dictionary = typeof nl;

export const locales = ["nl", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "nl";

const dictionaries: Record<Locale, Dictionary> = { nl, en };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Replace {key} placeholders in a dictionary string. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}

export const pageKeys = ["home", "howItWorks", "propertyTypes", "about", "request", "privacy"] as const;
export type PageKey = (typeof pageKeys)[number];

const pageSlugs: Record<PageKey, string> = {
  home: "",
  howItWorks: "how-it-works",
  propertyTypes: "property-types",
  about: "about",
  request: "request-an-offer",
  privacy: "privacy",
};

export function href(locale: Locale, page: PageKey): string {
  const slug = pageSlugs[page];
  return slug ? `/${locale}/${slug}` : `/${locale}`;
}

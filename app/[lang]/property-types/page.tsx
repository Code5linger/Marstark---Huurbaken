import type { Metadata } from "next";
import { FinalCta, PropertyTypes } from "@/components/sections";
import { isLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/property-types">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, "propertyTypes") : {};
}

export default async function PropertyTypesPage({ params }: PageProps<"/[lang]/property-types">) {
  const locale = (await params).lang as Locale;
  return (
    <>
      <PropertyTypes locale={locale} heading="h1" showMore={false} />
      <FinalCta locale={locale} />
    </>
  );
}

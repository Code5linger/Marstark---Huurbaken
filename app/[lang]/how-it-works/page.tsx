import type { Metadata } from "next";
import { FinalCta, PageHeader, Steps, Tenants } from "@/components/sections";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/how-it-works">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, "howItWorks") : {};
}

export default async function HowItWorks({ params }: PageProps<"/[lang]/how-it-works">) {
  const locale = (await params).lang as Locale;
  const t = getDictionary(locale).howItWorks;
  return (
    <>
      <PageHeader title={t.title} lead={t.lead} image={{ src: "/media/stairwell.jpg", alt: getDictionary(locale).imageAlt.howItWorks }} />
      <Steps steps={t.steps} />
      <Tenants locale={locale} />
      <FinalCta locale={locale} />
    </>
  );
}

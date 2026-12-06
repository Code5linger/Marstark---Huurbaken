import type { Metadata } from "next";
import { Approach, Faq, FinalCta, Hero, Intro, Problem, Process, PropertyTypes, Tenants } from "@/components/sections";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, "home") : {};
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const locale = (await params).lang as Locale;
  const faq = getDictionary(locale).faq;
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      <Hero locale={locale} />
      <Intro locale={locale} />
      <PropertyTypes locale={locale} />
      <Problem locale={locale} />
      <Approach locale={locale} />
      <Process locale={locale} />
      <Tenants locale={locale} />
      <Faq locale={locale} />
      <FinalCta locale={locale} />
    </>
  );
}

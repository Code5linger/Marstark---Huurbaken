import type { Metadata } from "next";
import { Approach, Faq, FinalCta, Intro, Problem, Process, Testimonials, WhatWeBuy } from "@/components/sections";
import { HeroScrub } from "@/components/motion/HeroScrub";
import { getDictionary, href, isLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, "home") : {};
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const locale = (await params).lang as Locale;
  const dict = getDictionary(locale);
  const faq = dict.faq;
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
      <HeroScrub
        eyebrow={dict.showcase.eyebrow}
        title={dict.hero.title}
        lead={dict.hero.lead}
        cardLabel={dict.hero.card}
        caption={dict.showcase.caption}
        cta={dict.nav.cta}
        ctaHref={href(locale, "request")}
        secondary={dict.hero.secondary}
        secondaryHref={href(locale, "howItWorks")}
        trust={`${dict.tenants.lead} § 566 BGB`}
        trustHref={`${href(locale, "howItWorks")}#tenants`}
        points={dict.hero.points}
        scroll={dict.hero.scroll}
      />
      <Intro locale={locale} />
      <WhatWeBuy locale={locale} />
      <Problem locale={locale} />
      <Approach locale={locale} />
      <Process locale={locale} />
      <Testimonials locale={locale} />
      <Faq locale={locale} />
      <FinalCta locale={locale} />
    </>
  );
}

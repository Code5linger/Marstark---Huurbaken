import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { getDictionary, href, isLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { propertyTypes } from "@/lib/inquiry";

export async function generateMetadata({ params }: PageProps<"/[lang]/request-an-offer">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, "request") : {};
}

export default async function RequestOffer({ params, searchParams }: PageProps<"/[lang]/request-an-offer">) {
  const locale = (await params).lang as Locale;
  const { units } = await searchParams;
  const initialUnits = typeof units === "string" && /^\d{1,4}$/.test(units) && Number(units) > 0 ? units : undefined;
  const dict = getDictionary(locale);
  const typeLabels = Object.fromEntries(propertyTypes.map((k) => [k, dict.types.items[k].title])) as Record<(typeof propertyTypes)[number], string>;
  return (
    <div className="wall [--dado:30%]">
      <div className="shell grid gap-10 pb-20 pt-14 md:pt-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <h1 className="text-4xl sm:text-5xl">{dict.request.title}</h1>
          <p className="measure mt-5 text-lg text-tinte-soft">{dict.request.lead}</p>
          <p className="mt-6 max-w-sm border-l-2 border-messing pl-4 text-[0.95rem] text-tinte-soft">{dict.tenants.lead}</p>
        </div>
        <InquiryForm
          locale={locale}
          t={dict.form}
          typeLabels={typeLabels}
          privacyHref={href(locale, "privacy")}
          homeHref={href(locale, "home")}
          initialUnits={initialUnits}
        />
      </div>
    </div>
  );
}

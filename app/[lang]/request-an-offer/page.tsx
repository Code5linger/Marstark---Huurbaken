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
  const { units, type } = await searchParams;
  const initialUnits = typeof units === "string" && /^\d{1,4}$/.test(units) && Number(units) > 0 ? units : undefined;
  const initialType = typeof type === "string" && (propertyTypes as readonly string[]).includes(type) ? type : undefined;
  const dict = getDictionary(locale);
  const typeLabels = Object.fromEntries(propertyTypes.map((k) => [k, dict.types.items[k].title])) as Record<(typeof propertyTypes)[number], string>;
  return (
    <div className="wall [--dado:30%]">
      <div className="shell grid gap-10 pb-20 pt-14 md:pt-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <h1 className="text-4xl sm:text-5xl">{dict.request.title}</h1>
          <p className="measure mt-5 text-lg text-tinte-soft">{dict.request.lead}</p>
          <p className="mt-6 max-w-sm border-l-2 border-messing pl-4 text-[0.95rem] text-tinte-soft">{dict.tenants.lead}</p>

          {/* Beside the form on wide screens: what sending it leads to. Phones go straight to the form. */}
          <div className="mt-12 hidden max-w-sm lg:block">
            <h2 className="font-sans text-sm font-semibold text-tinte-soft">{dict.request.nextTitle}</h2>
            <ol className="mt-3 border-t border-rule">
              {dict.process.steps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[1.75rem_1fr] gap-3 border-b border-rule py-3.5">
                  <span aria-hidden="true" className="font-serif text-xl leading-6 text-linoleum">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold leading-6">
                      {s.title}
                      {i === 0 ? <span className="ml-2 text-sm font-normal text-tinte-soft">({dict.request.here})</span> : null}
                    </p>
                    <p className="mt-0.5 text-[0.95rem] text-tinte-soft">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <InquiryForm
          locale={locale}
          t={dict.form}
          typeLabels={typeLabels}
          privacyHref={href(locale, "privacy")}
          homeHref={href(locale, "home")}
          initialUnits={initialUnits}
          initialType={initialType}
        />
      </div>
    </div>
  );
}

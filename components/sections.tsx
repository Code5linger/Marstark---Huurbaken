import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { propertyTypes } from "@/lib/inquiry";
import { DoorbellPanel } from "./DoorbellPanel";
import { Facade } from "./Facade";

const BGB_566_URL = "https://www.gesetze-im-internet.de/bgb/__566.html";
const BGB_566_TEXT =
  "Wird der vermietete Wohnraum nach der Überlassung an den Mieter von dem Vermieter an einen Dritten veräußert, so tritt der Erwerber anstelle des Vermieters in die sich während der Dauer seines Eigentums aus dem Mietverhältnis ergebenden Rechte und Pflichten ein.";

export function Hero({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).hero;
  return (
    <section className="wall [--dado:46%] lg:[--dado:30%]">
      <div className="shell grid items-center gap-10 pb-10 pt-12 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pb-20 lg:pt-20">
        <div className="flex max-w-[38rem] flex-col lg:self-stretch lg:pt-6">
          <h1 className="text-[2.35rem] sm:text-5xl lg:text-[3.6rem]">{t.title}</h1>
          <p className="measure mt-6 text-lg text-tinte-soft sm:text-[1.2rem]">{t.lead}</p>
          <p className="mt-8">
            <Link href={href(locale, "howItWorks")} className="link font-semibold">
              {t.secondary}
            </Link>
          </p>
          <p className="mt-8 hidden max-w-sm border-l-2 border-messing pl-4 text-[0.95rem] text-emaille/85 lg:mt-auto lg:block">
            <a href="#tenants" className="hover:underline hover:underline-offset-4">
              {getDictionary(locale).tenants.lead} <span className="whitespace-nowrap">§ 566 BGB</span>
            </a>
          </p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <DoorbellPanel t={t.panel} requestHref={href(locale, "request")} />
        </div>
      </div>
    </section>
  );
}

export function Intro({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).intro;
  return (
    <section className="shell grid gap-6 py-16 md:grid-cols-[1fr_1.4fr] md:gap-12 md:py-24">
      <h2 className="text-3xl sm:text-4xl">{t.title}</h2>
      <div>
        <p className="measure text-lg sm:text-xl">{t.body}</p>
        <h3 className="mt-8 font-sans text-sm font-semibold text-tinte-soft">{t.audienceTitle}</h3>
        <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-2">
          {t.audience.map((a) => (
            <li key={a} className="border border-tinte/25 px-3 py-1.5 text-[0.95rem]">
              {a}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Property types, laid out like the residents' directory in an entrance hall. */
export function PropertyTypes({ locale, heading = "h2", showMore = true }: { locale: Locale; heading?: "h1" | "h2"; showMore?: boolean }) {
  const t = getDictionary(locale).types;
  const H = heading;
  return (
    <section className="border-t border-rule bg-emaille">
      <div className="shell grid gap-8 py-16 md:grid-cols-[1fr_1.4fr] md:gap-12 md:py-24">
        <div>
          <H className={heading === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"}>{t.title}</H>
          <p className="mt-5 max-w-md text-tinte-soft">{t.lead}</p>
        </div>
        <div>
          <dl className="border-t-2 border-tinte">
            {propertyTypes.map((key) => (
              <div key={key} className="grid gap-1 border-b border-rule py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                <dt className="font-serif text-xl">{t.items[key].title}</dt>
                <dd className="text-tinte-soft">{t.items[key].text}</dd>
              </div>
            ))}
          </dl>
          {showMore ? (
            <p className="mt-6">
              <Link href={href(locale, "propertyTypes")} className="link">
                {t.more}
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function Problem({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).problem;
  return (
    <section className="shell py-16 md:py-24">
      <h2 className="max-w-2xl text-3xl sm:text-4xl">{t.title}</h2>
      <p className="measure mt-5 text-lg text-tinte-soft">{t.lead}</p>
      <ul className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2">
        {t.items.map((item) => (
          <li key={item.title} className="border-t border-tinte/60 pt-4">
            <h3 className="font-sans text-lg font-semibold">{item.title}</h3>
            <p className="mt-2 text-tinte-soft">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Approach({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).approach;
  return (
    <section className="bg-sockel text-emaille">
      <div className="shell grid gap-8 py-16 md:grid-cols-[1fr_1.4fr] md:gap-12 md:py-24">
        <h2 className="text-3xl sm:text-4xl">{t.title}</h2>
        <ul className="space-y-8">
          {t.items.map((item) => (
            <li key={item.title} className="grid gap-2 border-l-2 border-messing pl-5">
              <h3 className="font-sans text-lg font-semibold">{item.title}</h3>
              <p className="text-emaille/80">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Process({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).process;
  return (
    <section className="shell py-16 md:py-24">
      <h2 className="text-3xl sm:text-4xl">{t.title}</h2>
      <ol className="mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
        {t.steps.map((step, i) => (
          <li key={step.title} className="relative md:pt-12">
            <span aria-hidden="true" className="absolute left-0 right-0 top-[1.15rem] hidden h-px bg-tinte/30 md:block" />
            <span className="relative flex items-baseline gap-3 md:block">
              <span className="font-serif text-2xl text-linoleum md:absolute md:-top-12 md:bg-putz md:pr-3 md:text-3xl">{i + 1}</span>
              <h3 className="font-sans text-lg font-semibold">{step.title}</h3>
            </span>
            <p className="mt-2 text-tinte-soft">{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-10">
        <Link href={href(locale, "howItWorks")} className="link font-semibold">
          {t.more}
        </Link>
      </p>
    </section>
  );
}

export function Tenants({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).tenants;
  return (
    <section id="tenants" className="border-y border-rule bg-emaille">
      <div className="shell grid gap-10 py-16 md:py-24 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div>
          <h2 className="text-3xl sm:text-5xl">{t.title}</h2>
          <p className="mt-4 font-serif text-2xl italic text-sockel">{t.lead}</p>
          <div className="measure mt-6 space-y-4">
            {t.body.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>
        <figure className="self-start border-l-4 border-messing bg-putz p-6 sm:p-8">
          <figcaption className="text-sm font-semibold text-tinte-soft">{t.quoteLabel}</figcaption>
          <blockquote lang="de" cite={BGB_566_URL} className="mt-4 font-serif text-xl leading-relaxed">
            „{BGB_566_TEXT}“
          </blockquote>
          <p className="mt-6">
            <a href={BGB_566_URL} className="link font-semibold" target="_blank" rel="noopener noreferrer">
              {t.link}
            </a>
          </p>
          <p className="mt-4 text-sm text-tinte-soft">{t.disclaimer}</p>
        </figure>
      </div>
    </section>
  );
}

export function Faq({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).faq;
  return (
    <section className="shell grid gap-8 py-16 md:grid-cols-[1fr_1.6fr] md:gap-12 md:py-24">
      <h2 className="text-3xl sm:text-4xl">{t.title}</h2>
      <div className="faq border-t-2 border-tinte">
        {t.items.map((item) => (
          <details key={item.q} className="border-b border-rule">
            <summary className="flex cursor-pointer items-start justify-between gap-6 py-5 font-semibold">
              <span>{item.q}</span>
              <span aria-hidden="true" className="mark relative mt-3 h-3 w-3 flex-none" />
            </summary>
            <p className="measure pb-6 text-tinte-soft">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCta({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).finalCta;
  return (
    <section className="overflow-hidden bg-sockel text-emaille">
      <div className="shell relative grid items-end gap-8 pt-16 md:grid-cols-[1.3fr_1fr] md:pt-20">
        <div className="pb-16 md:pb-20">
          <h2 className="text-3xl sm:text-5xl">{t.title}</h2>
          <p className="measure mt-5 text-lg text-emaille/80">{t.body}</p>
          <Link href={href(locale, "request")} className="btn btn-primary mt-8">
            {t.button}
          </Link>
        </div>
        <Facade className="mx-auto hidden w-full max-w-[19rem] text-emaille/45 md:block" />
      </div>
    </section>
  );
}

export function PageHeader({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="shell pb-6 pt-14 md:pt-20">
      <h1 className="max-w-3xl text-4xl sm:text-5xl">{title}</h1>
      {lead ? <p className="measure mt-5 text-lg text-tinte-soft sm:text-xl">{lead}</p> : null}
    </div>
  );
}

export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="shell max-w-4xl pb-20 pt-6">
      {steps.map((step, i) => (
        <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-rule py-7 sm:grid-cols-[4rem_1fr]">
          <span className="font-serif text-3xl text-linoleum sm:text-4xl">{i + 1}</span>
          <div>
            <h2 className="text-2xl">{step.title}</h2>
            <p className="measure mt-2 text-tinte-soft">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

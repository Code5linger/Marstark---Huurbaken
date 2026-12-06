import Image from "next/image";
import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { propertyTypes } from "@/lib/inquiry";
import { Facade } from "./Facade";
import { ParallaxImage } from "./ParallaxImage";
import { TestimonialDeck } from "./TestimonialDeck";
import { ProcessRail } from "./motion/ProcessRail";
import { StackingCards } from "./motion/StackingCards";
import { ScrollFillText } from "./motion/ScrollFillText";
import { SplitFlipCards } from "./motion/SplitFlipCards";
import { ProblemRows } from "./motion/ProblemRows";

/** Photo per property type (CC0, see public/media/CREDITS.md). */
const typeImages: Record<(typeof propertyTypes)[number], string> = {
  apartment: "/media/front-door.jpg",
  multifamily: "/media/facade-rows.jpg",
  portfolio: "/media/block.jpg",
  inherited: "/media/shutters.jpg",
  renovation: "/media/empty-room.jpg",
  other: "/media/curved.jpg",
};

const BGB_566_URL = "https://www.gesetze-im-internet.de/bgb/__566.html";
const BGB_566_TEXT =
  "Wird der vermietete Wohnraum nach der Überlassung an den Mieter von dem Vermieter an einen Dritten veräußert, so tritt der Erwerber anstelle des Vermieters in die sich während der Dauer seines Eigentums aus dem Mietverhältnis ergebenden Rechte und Pflichten ein.";

/** What Huurbaken does: one large statement that fills in word by word as you scroll. */
export function Intro({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).intro;
  return (
    <section className="shell py-20 md:py-36">
      <h2 className="flex items-center gap-3 font-plate text-sm uppercase tracking-[0.18em] text-tinte-soft">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-linoleum" />
        {t.title}
      </h2>
      <ScrollFillText
        text={t.statement}
        images={{ canal: "/media/canal.jpg", facade: "/media/facade-rows.jpg", door: "/media/front-door.jpg" }}
        className="mt-8 max-w-[22ch] font-serif text-[2.1rem] leading-[1.12] tracking-[-0.02em] sm:text-5xl md:max-w-[24ch] lg:text-[4.1rem]"
      />
      <div data-reveal className="mt-12 grid gap-4 md:mt-16 md:grid-cols-[14rem_1fr] md:items-baseline">
        <h3 className="font-sans text-sm font-semibold text-tinte-soft">{t.audienceTitle}</h3>
        <ul className="flex flex-wrap gap-2">
          {t.audience.map((a) => (
            <li key={a} className="rounded-full border border-tinte/25 px-3.5 py-1.5 text-[0.95rem]">
              {a}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** What we buy, on the homepage: one red card that splits into three groups and flips. */
export function WhatWeBuy({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).types;
  const requestHref = href(locale, "request");
  const groups = t.groups.map((g) => ({
    title: g.title,
    text: g.text,
    links: g.keys.map((k) => ({ href: `${requestHref}?type=${k}`, label: t.items[k as (typeof propertyTypes)[number]].title })),
  }));
  return (
    <section className="bg-putz">
      <div className="shell pb-16 md:pb-24">
        <h2 className="sr-only">{t.title}</h2>
        <SplitFlipCards eyebrow={t.title} statement={t.front} hint={t.hint} groups={groups} />
        <div className="mt-10 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <p className="max-w-xl text-tinte-soft">{t.lead}</p>
          <Link href={href(locale, "propertyTypes")} className="arrow-link font-semibold">
            {t.more} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Property types, laid out like the residents' directory in an entrance hall. */
export function PropertyTypes({ locale, heading = "h2", showMore = true }: { locale: Locale; heading?: "h1" | "h2"; showMore?: boolean }) {
  const t = getDictionary(locale).types;
  const H = heading;
  const Item = heading === "h1" ? "h2" : "h3";
  const requestHref = href(locale, "request");
  return (
    <section className="border-t border-rule bg-emaille">
      <div className="shell grid gap-8 py-16 md:grid-cols-[1fr_1.4fr] md:gap-12 md:py-24">
        <div>
          <H data-split className={heading === "h1" ? "text-4xl sm:text-6xl" : "text-3xl sm:text-5xl"}>
            {t.title}
          </H>
          <p data-reveal className="mt-5 max-w-md text-tinte-soft">
            {t.lead}
          </p>
        </div>
        <div>
          {/* Each row starts the inquiry with that type already chosen */}
          <ul data-reveal-stagger className="border-t-2 border-tinte">
            {propertyTypes.map((key) => (
              <li
                key={key}
                className="type-row group relative grid grid-cols-[5.5rem_1fr_auto] items-start gap-4 border-b border-rule py-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-linoleum sm:grid-cols-[7.5rem_1fr_auto] sm:items-center sm:gap-6"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-putz">
                  <Image
                    src={typeImages[key]}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 120px, 88px"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-110"
                  />
                </div>
                <div className="grid gap-1 sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <Item className="text-xl leading-snug transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:translate-x-1.5">
                    <Link href={`${requestHref}?type=${key}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {t.items[key].title}
                      <span className="sr-only">, {t.start}</span>
                    </Link>
                  </Item>
                  <p className="text-tinte-soft">{t.items[key].text}</p>
                </div>
                <span aria-hidden="true" className="type-arrow self-center pr-1 text-xl text-tinte-soft">
                  →
                </span>
              </li>
            ))}
          </ul>
          {showMore ? (
            <p className="mt-6">
              <Link href={href(locale, "propertyTypes")} className="arrow-link font-semibold">
                {t.more} <span aria-hidden="true">→</span>
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Photo per problem row (CC0, see public/media/CREDITS.md). */
const problemImages = ["/media/empty-room.jpg", "/media/front-door.jpg", "/media/shutters.jpg", "/media/stairwell.jpg"];

/** Why rented property is hard to sell: large rows; with a mouse, a photo and falling tags per row. */
export function Problem({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).problem;
  return (
    <section className="shell py-16 md:py-28">
      <div className="grid gap-5 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-12">
        <h2 data-split className="max-w-2xl text-3xl sm:text-5xl">
          {t.title}
        </h2>
        <p data-reveal className="max-w-md text-lg text-tinte-soft md:justify-self-end">
          {t.lead}
        </p>
      </div>
      <ProblemRows items={t.items} images={problemImages} />
    </section>
  );
}

/** Photo per approach card (CC0, see public/media/CREDITS.md). */
const approachImages = ["/media/canal.jpg", "/media/front-door.jpg", "/media/yard.jpg", "/media/brick-street.jpg"];
const approachThemes = [
  "bg-emaille text-tinte",
  "bg-linoleum text-emaille",
  "bg-putz text-tinte",
  "bg-tinte text-emaille ring-1 ring-emaille/10",
];

/** The four promises as stacking cards: each one sticks and the next slides over it. */
export function Approach({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).approach;
  const total = String(t.items.length).padStart(2, "0");
  return (
    <section data-dark className="bg-sockel text-emaille">
      <div className="shell pb-16 pt-16 md:pb-28 md:pt-28">
        <div className="grid gap-5 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-12">
          <h2 data-split className="text-3xl sm:text-5xl">
            {t.title}
          </h2>
          <p data-reveal className="max-w-md text-lg text-emaille/80 md:justify-self-end">
            {t.lead}
          </p>
        </div>
        <StackingCards className="mt-12 md:mt-16">
          {t.items.map((item, i) => (
            <li
              key={item.title}
              data-stack-card
              className="sticky mb-[8vh] md:mb-[14vh]"
              style={{ top: `calc(5.5rem + ${i} * 1.1rem)` }}
            >
              <article
                data-stack-inner
                className={`relative grid origin-top overflow-hidden rounded-[1.75rem] shadow-[0_-18px_50px_-24px_rgb(0_0_0/0.6)] md:h-[min(66svh,32rem)] md:grid-cols-[1.15fr_1fr] ${approachThemes[i % approachThemes.length]}`}
              >
                <div className="flex flex-col justify-between gap-8 p-6 sm:p-10 md:order-none">
                  <p className="flex items-center justify-between font-plate text-sm">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span className="opacity-60">/ {total}</span>
                  </p>
                  <div>
                    <h3 className="max-w-md text-3xl leading-[1.05] tracking-[-0.015em] sm:text-[2.75rem]">{item.title}</h3>
                    <p className="mt-4 max-w-md text-[1.0625rem] opacity-80 sm:text-lg">{item.text}</p>
                  </div>
                </div>
                <div className="relative order-first h-44 sm:h-60 md:order-none md:h-auto">
                  <Image src={approachImages[i % approachImages.length]} alt="" fill sizes="(min-width: 768px) 34vw, 100vw" className="object-cover" />
                </div>
                <span data-stack-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-tinte opacity-0" />
              </article>
            </li>
          ))}
          {/* The hold: sticky cards stay stuck until their list ends, so this keeps the pile in place
              while the last card rests on top, instead of everything scrolling off the moment it lands */}
          <li aria-hidden="true" className="h-[22vh] md:h-[36vh]" />
        </StackingCards>
      </div>
    </section>
  );
}

export function Process({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).process;
  return (
    <section className="shell py-16 md:py-28">
      <div className="grid gap-5 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-12">
        <h2 data-split className="text-3xl sm:text-5xl">
          {t.title}
        </h2>
        <div data-reveal className="md:justify-self-end">
          <p className="max-w-md text-lg text-tinte-soft">{t.lead}</p>
          <p className="mt-4">
            <Link href={href(locale, "howItWorks")} className="arrow-link font-semibold">
              {t.more} <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </div>
      <ProcessRail steps={t.steps} stepLabel={t.stepLabel} start={t.start} startHref={href(locale, "request")} />
    </section>
  );
}

/**
 * Client quotes as a fanned deck. The dictionary ships placeholder quotes (`placeholder: true`):
 * those render in development only, so invented reviews can never reach the live site.
 * Replace them with real quotes, used with the client's consent, and drop the flag.
 */
export function Testimonials({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).testimonials;
  if (t.placeholder && process.env.NODE_ENV === "production") return null;
  return (
    <section className="shell py-10 md:py-16">
      <div data-dark className="overflow-hidden rounded-[2rem] bg-tinte px-5 py-14 text-emaille sm:px-10 md:py-20">
        {t.placeholder ? (
          <p className="mx-auto mb-6 w-fit rounded-full border border-messing/60 px-3 py-1 font-plate text-xs text-messing">
            Placeholder quotes, development only. Replace with real, consented client quotes.
          </p>
        ) : null}
        <h2 data-split className="mx-auto max-w-xl text-center text-3xl sm:text-5xl">
          {t.title}
        </h2>
        <p data-reveal className="mx-auto mt-4 max-w-md text-center text-emaille/75">
          {t.lead}
        </p>
        <div data-reveal className="mt-8 md:mt-12">
          <TestimonialDeck items={t.items} />
        </div>
      </div>
    </section>
  );
}

export function Tenants({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).tenants;
  return (
    <section id="tenants" className="border-y border-rule bg-emaille">
      <div className="shell grid gap-10 py-16 md:py-24 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div>
          <h2 data-split className="text-3xl sm:text-5xl">
            {t.title}
          </h2>
          <p className="mt-4 font-serif text-2xl italic text-sockel">{t.lead}</p>
          <div data-reveal className="measure mt-6 space-y-4">
            {t.body.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>
        <figure data-reveal className="self-start rounded-r-2xl border-l-4 border-messing bg-putz p-6 sm:p-8">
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
    <section className="shell grid gap-8 py-16 md:grid-cols-[1fr_1.6fr] md:gap-12 md:py-28">
      <h2 data-split className="text-3xl sm:text-5xl">
        {t.title}
      </h2>
      <div data-reveal className="faq border-t-2 border-tinte">
        {t.items.map((item) => (
          <details key={item.q} className="border-b border-rule">
            <summary className="flex cursor-pointer items-start justify-between gap-6 py-5 font-semibold transition-colors hover:text-linoleum">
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
    <section data-dark data-cta-zone className="relative isolate overflow-hidden bg-sockel text-emaille">
      <ParallaxImage src="/media/yard.jpg" alt="" className="absolute! inset-0 -z-10 opacity-30 mix-blend-luminosity" amount={10} />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-sockel via-sockel/90 to-sockel/40" />
      <div className="shell relative grid items-end gap-8 pt-20 md:grid-cols-[1.3fr_1fr] md:pt-28">
        <div className="pb-20 md:pb-28">
          <h2 data-split className="text-4xl sm:text-6xl">
            {t.title}
          </h2>
          <p className="measure mt-5 text-lg text-emaille/80">{t.body}</p>
          <Link href={href(locale, "request")} className="btn btn-primary mt-8">
            <span>{t.button}</span>
          </Link>
        </div>
        <Facade className="mx-auto hidden w-full max-w-[19rem] text-emaille/45 md:block" />
      </div>
    </section>
  );
}

export function PageHeader({ title, lead, image }: { title: string; lead?: string; image?: { src: string; alt: string } }) {
  return (
    <div className="shell pb-6 pt-14 md:pt-20">
      <h1 data-split className="max-w-4xl text-4xl tracking-[-0.02em] sm:text-6xl">
        {title}
      </h1>
      {lead ? (
        <p data-reveal className="measure mt-5 text-lg text-tinte-soft sm:text-xl">
          {lead}
        </p>
      ) : null}
      {image ? (
        <ParallaxImage src={image.src} alt={image.alt} priority sizes="(min-width: 1216px) 1152px, 100vw" className="mt-10 aspect-[16/9] rounded-2xl md:mt-14 md:aspect-[21/9]" />
      ) : null}
    </div>
  );
}

export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol data-reveal-stagger className="shell max-w-4xl pb-20 pt-6">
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

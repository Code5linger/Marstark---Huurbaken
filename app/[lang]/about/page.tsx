import type { Metadata } from "next";
import { FinalCta, PageHeader } from "@/components/sections";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { LogoMark } from "@/components/Logo";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, "about") : {};
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const locale = (await params).lang as Locale;
  const t = getDictionary(locale).about;
  return (
    <>
      <PageHeader title={t.title} lead={t.lead} image={{ src: "/media/block.jpg", alt: getDictionary(locale).imageAlt.about }} />
      <div className="shell grid gap-12 pb-20 pt-8 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <ul data-reveal-stagger className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {t.principles.map((p) => (
            <li key={p.title} className="border-t border-tinte/60 pt-4">
              <h2 className="text-2xl">{p.title}</h2>
              <p className="mt-2 text-tinte-soft">{p.text}</p>
            </li>
          ))}
        </ul>
        <aside data-reveal className="self-start space-y-8 rounded-2xl bg-emaille p-6 sm:p-8">
          <div>
            <LogoMark className="h-12 w-12" />
            <h2 className="mt-4 text-2xl">{t.name}</h2>
            <p className="mt-2 text-tinte-soft">{t.nameText}</p>
          </div>
          <div className="border-t border-rule pt-6">
            <h2 className="font-sans text-base font-semibold">{t.company}</h2>
            <p className="mt-1 text-tinte-soft">{t.companyText}</p>
          </div>
        </aside>
      </div>
      <FinalCta locale={locale} />
    </>
  );
}

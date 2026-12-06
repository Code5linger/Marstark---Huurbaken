import type { Metadata } from "next";
import { PageHeader } from "@/components/sections";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, "privacy") : {};
}

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const locale = (await params).lang as Locale;
  const t = getDictionary(locale).privacy;
  return (
    <>
      <PageHeader title={t.title} lead={t.updated} />
      <div className="shell max-w-3xl pb-20 pt-4">
        {t.sections.map((s) => (
          <section key={s.title} className="border-t border-rule py-7">
            <h2 className="text-2xl">{s.title}</h2>
            <div className="measure mt-3 space-y-3 text-tinte-soft">
              {s.body.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

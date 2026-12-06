import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { IconWordmark } from "./IconWordmark";

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.footer;
  const n = dict.nav;
  const links = [
    { href: href(locale, "howItWorks"), label: n.howItWorks },
    { href: href(locale, "propertyTypes"), label: n.propertyTypes },
    { href: href(locale, "about"), label: n.about },
    { href: href(locale, "request"), label: n.cta },
    { href: href(locale, "privacy"), label: n.privacy },
  ];
  return (
    <footer data-dark data-cta-zone className="bg-tinte text-emaille/85">
      <div className="shell pt-10 sm:pt-14">
        <IconWordmark label="Huurbaken" />
        <p aria-hidden="true" className="flex flex-wrap gap-x-5 gap-y-1 pt-2.5 text-sm text-emaille/55">
          <span><b className="font-semibold text-emaille">{t.hint.hover}</b> {t.hint.hoverAction}</span>
          <span><b className="font-semibold text-emaille">{t.hint.click}</b> {t.hint.clickAction}</span>
          <span><b className="font-semibold text-emaille">{t.hint.clickAgain}</b> {t.hint.clickAgainAction}</span>
          <span>{t.hint.rebuild}</span>
        </p>
      </div>
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <p className="max-w-[32ch] font-serif text-[1.375rem] leading-snug text-emaille">{t.tagline}</p>
        <div>
          <h2 className="font-sans text-sm font-semibold text-emaille">{t.pages}</h2>
          <ul className="mt-2 text-[0.95rem]">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1.5 hover:text-emaille hover:underline hover:underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-emaille">{t.contact}</h2>
          <ul className="mt-3.5 space-y-3 text-[0.95rem]">
            <li>{t.address}</li>
            <li>{t.phone}</li>
            <li>{t.email}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-emaille/15">
        <div className="shell flex flex-col gap-1 py-5 text-sm text-emaille/60 sm:flex-row sm:justify-between">
          <span>{t.rights}</span>
          <span>{t.entity}</span>
        </div>
      </div>
    </footer>
  );
}

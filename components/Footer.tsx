import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { LogoMark } from "./Logo";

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
    <footer className="bg-tinte text-emaille/85">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5 text-emaille">
            <LogoMark className="h-8 w-8" />
            <span className="font-serif text-2xl font-medium">huurbaken</span>
          </div>
          <p className="mt-4 text-[0.95rem]">{t.tagline}</p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-emaille">{t.pages}</h2>
          <ul className="mt-3 space-y-2 text-[0.95rem]">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-emaille hover:underline hover:underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-emaille">{t.contact}</h2>
          <ul className="mt-3 space-y-2 text-[0.95rem]">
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

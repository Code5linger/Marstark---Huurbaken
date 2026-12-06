import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { Logo } from "./Logo";
import { LanguageSwitch } from "./LanguageSwitch";

export function Header({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).nav;
  const links = [
    { href: href(locale, "howItWorks"), label: t.howItWorks },
    { href: href(locale, "propertyTypes"), label: t.propertyTypes },
    { href: href(locale, "about"), label: t.about },
  ];
  return (
    <header className="relative z-20 border-b border-rule/70 bg-putz">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-emaille focus:px-3 focus:py-2">
        {t.skip}
      </a>
      <div className="shell flex h-18 items-center justify-between gap-4">
        <Link href={href(locale, "home")} aria-label={t.home} className="min-w-0 shrink">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[0.95rem] hover:underline hover:underline-offset-4">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <LanguageSwitch locale={locale} label={t.switchTo} short={t.switchToShort} groupLabel={t.language} />
          <Link href={href(locale, "request")} className="btn btn-primary hidden min-h-11 px-4 py-2 sm:inline-flex">
            {t.cta}
          </Link>
          <details className="group relative lg:hidden">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-1 text-[0.95rem] font-semibold [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="flex w-5 flex-col gap-[5px]">
                <span className="h-[1.5px] bg-current" />
                <span className="h-[1.5px] bg-current" />
                <span className="h-[1.5px] bg-current" />
              </span>
              <span className="sr-only sm:not-sr-only">{t.menu}</span>
            </summary>
            <nav aria-label="Mobile" className="absolute right-0 top-full mt-2 w-64 border border-rule bg-emaille p-2 shadow-[0_12px_30px_-12px_rgb(0_0_0/0.35)]">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="block px-3 py-3 hover:bg-putz">
                  {l.label}
                </Link>
              ))}
              <Link href={href(locale, "request")} className="btn btn-primary mt-2 w-full">
                {t.cta}
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

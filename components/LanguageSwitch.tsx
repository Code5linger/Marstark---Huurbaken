"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

export function LanguageSwitch({ locale, label, short, groupLabel }: { locale: Locale; label: string; short: string; groupLabel: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const target: Locale = locale === "nl" ? "en" : "nl";
  const rest = pathname.replace(/^\/(nl|en)(?=\/|$)/, "");
  return (
    <nav aria-label={groupLabel} className="text-sm">
      <span className="sr-only">{groupLabel}: </span>
      <span aria-hidden="true" className="font-semibold">
        {locale.toUpperCase()}
      </span>
      <span aria-hidden="true" className="mx-1.5 text-tinte-soft">
        /
      </span>
      <Link href={`/${target}${rest}`} hrefLang={target} lang={target} className="link text-tinte-soft hover:text-tinte">
        <span aria-hidden="true">{short}</span>
        <span className="sr-only">{label}</span>
      </Link>
    </nav>
  );
}

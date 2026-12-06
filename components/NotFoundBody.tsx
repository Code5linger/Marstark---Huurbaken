"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Copy = { title: string; body: string; link: string; cta: string; homeHref: string; ctaHref: string };

/**
 * not-found.tsx receives no params, so the language is read from the URL:
 * the visitor's language leads, the other one follows in a quieter block.
 */
export function NotFoundBody({ nl, en }: { nl: Copy; en: Copy }) {
  const lang = usePathname()?.startsWith("/en") ? "en" : "nl";
  const other = lang === "en" ? "nl" : "en";
  const t = lang === "en" ? en : nl;
  const o = lang === "en" ? nl : en;
  return (
    <div className="shell py-20 md:py-32">
      <p aria-hidden="true" className="font-plate text-sm tracking-[0.18em] text-tinte-soft">
        404
      </p>
      <h1 className="mt-4 max-w-3xl text-4xl tracking-[-0.02em] sm:text-6xl">{t.title}</h1>
      <p className="measure mt-5 text-lg text-tinte-soft">{t.body}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Link href={t.homeHref} className="btn btn-primary">
          <span>{t.link}</span>
        </Link>
        <Link href={t.ctaHref} className="arrow-link font-semibold">
          {t.cta} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div lang={other} className="mt-16 max-w-xl border-t border-rule pt-6">
        <p className="font-semibold">{o.title}</p>
        <p className="mt-2">
          <Link href={o.homeHref} className="link text-tinte-soft hover:text-tinte">
            {o.link}
          </Link>
        </p>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { format } from "@/lib/i18n";

const MIN_UNITS = 1;
const MAX_UNITS = 20;

type PanelText = {
  label: string;
  decrease: string;
  increase: string;
  one: string;
  many: string;
  max: string;
  aria: string;
  cta: string;
  caption: string;
  names: string[];
};

export function DoorbellPanel({ t, requestHref }: { t: PanelText; requestHref: string }) {
  const [units, setUnits] = useState(6);
  const [pressed, setPressed] = useState<number | null>(null);
  const labelId = useId();

  const change = (delta: number) => setUnits((u) => Math.min(MAX_UNITS, Math.max(MIN_UNITS, u + delta)));

  const countLabel = units === 1 ? t.one : format(units === MAX_UNITS ? t.max : t.many, { n: units });
  const twoColumns = units > 7;
  const rows = Array.from({ length: units }, (_, i) => i);

  return (
    <div className="w-full max-w-[22rem]">
      {/* The physical panel. Purely visual; the controls below drive it. */}
      <div role="img" aria-label={format(t.aria, { n: units })} className="plate px-5 pb-6 pt-5 sm:px-6">
        <span className="screw left-2.5 top-2.5" />
        <span className="screw right-2.5 top-2.5" />
        <span className="screw bottom-2.5 left-2.5" />
        <span className="screw bottom-2.5 right-2.5" />

        <div className="grille mx-auto mb-5 h-12 w-24" />

        <ul className={`grid gap-x-3 gap-y-2.5 ${twoColumns ? "grid-cols-2" : "grid-cols-1"}`}>
          {rows.map((i) => (
            <li
              key={i}
              className="plate-row flex items-center gap-2.5"
              style={{ animationDelay: `${Math.min(i, 8) * 18}ms` }}
              onPointerDown={() => setPressed(i)}
              onPointerUp={() => setPressed(null)}
              onPointerLeave={() => setPressed(null)}
            >
              <span
                className={`nameplate flex min-w-0 flex-1 items-center truncate px-2 uppercase tracking-[0.06em] ${
                  twoColumns ? "h-7 text-[0.68rem]" : "h-8 text-[0.8rem]"
                }`}
              >
                {t.names[i % t.names.length]}
              </span>
              <span
                className={`bell transition-transform duration-75 ${twoColumns ? "h-6 w-6" : "h-7 w-7"} ${
                  pressed === i ? "scale-95 brightness-90" : ""
                }`}
              />
            </li>
          ))}
        </ul>
      </div>

      {/* Controls */}
      <div className="mt-5 bg-emaille/95 p-4 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.5)]">
        <p id={labelId} className="text-[0.95rem] font-semibold">
          {t.label}
        </p>
        <div className="mt-3 flex items-center justify-between gap-3" role="group" aria-labelledby={labelId}>
          <button
            type="button"
            onClick={() => change(-1)}
            disabled={units <= MIN_UNITS}
            aria-label={t.decrease}
            className="grid h-12 w-12 place-items-center border border-tinte/70 text-2xl leading-none hover:bg-putz disabled:opacity-35"
          >
            <span aria-hidden="true">−</span>
          </button>
          <output aria-live="polite" className="flex-1 text-center font-serif text-xl">
            {countLabel}
          </output>
          <button
            type="button"
            onClick={() => change(1)}
            disabled={units >= MAX_UNITS}
            aria-label={t.increase}
            className="grid h-12 w-12 place-items-center border border-tinte/70 text-2xl leading-none hover:bg-putz disabled:opacity-35"
          >
            <span aria-hidden="true">+</span>
          </button>
        </div>
        <Link href={`${requestHref}?units=${units}`} className="btn btn-primary mt-4 w-full">
          {t.cta}
        </Link>
      </div>
      <p className="mt-3 text-sm text-emaille/80">{t.caption}</p>
    </div>
  );
}

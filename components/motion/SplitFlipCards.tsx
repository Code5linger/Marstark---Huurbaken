"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./MotionProvider";

gsap.registerPlugin(ScrollTrigger);

type Group = { title: string; text: string; links: { href: string; label: string }[] };

/**
 * One Linoleum card that breaks into three and flips. While the section is pinned,
 * scrolling down opens gaps between the three pieces, rounds their inner corners and
 * then turns each one over to show a group of property types. Scrolling up closes it
 * again. On phones, with reduced motion or without scripts, the three backs simply
 * sit as ordinary cards.
 */
export function SplitFlipCards({ eyebrow, statement, hint, groups }: { eyebrow: string; statement: string; hint: string; groups: Group[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      el.dataset.flip = "ready";
      const cards = gsap.utils.toArray<HTMLElement>("[data-flip-card]", el);
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: el, start: "center center", end: "+=170%", pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      tl.to(el, { "--gap": "1.25rem", "--ri": "1.75rem", duration: 1 })
        .to("[data-flip-hint]", { autoAlpha: 0, duration: 0.8 }, 0.1)
        .to(cards, { y: (i) => (i === 1 ? -14 : 0), duration: 1 }, 0)
        .to(cards, { rotateY: 180, duration: 1.4, stagger: 0.3 }, 0.9)
        .to(cards, { y: 0, duration: 0.6 }, ">-0.6")
        .to({}, { duration: 0.3 });
      return () => {
        delete el.dataset.flip;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="flip-row">
      {groups.map((g, i) => (
        <div key={g.title} data-flip-card data-i={i} className="flip-card">
          {/* Front: one slice of the single red card */}
          <div aria-hidden="true" className="flip-face flip-front">
            <div className="flip-front-art" style={{ left: `calc(${-i} * (100% + var(--gap)))` }}>
              <p className="font-plate text-sm uppercase tracking-[0.18em] text-emaille/80">{eyebrow}</p>
              <p className="max-w-[16ch] font-serif text-[clamp(2.75rem,6.2vw,5.6rem)] leading-[0.98] tracking-[-0.025em]">{statement}</p>
              <p data-flip-hint className="flex items-center gap-3 text-sm text-emaille/80">
                <span className="hero-hint-line rotate-0" />
                {hint}
              </p>
            </div>
          </div>
          {/* Back: the group of property types */}
          <div className="flip-face flip-back">
            <p className="flex items-center justify-between font-plate text-sm text-tinte-soft">
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span>/ {String(groups.length).padStart(2, "0")}</span>
            </p>
            <div>
              <h3 className="text-3xl leading-tight tracking-[-0.015em] lg:text-[2.4rem]">{g.title}</h3>
              <p className="mt-3 text-tinte-soft">{g.text}</p>
              <ul className="mt-6 border-t border-rule">
                {g.links.map((l) => (
                  <li key={l.href} className="border-b border-rule">
                    <Link href={l.href} className="flip-link flex items-center justify-between gap-4 py-3 font-semibold">
                      {l.label}
                      <span aria-hidden="true" className="text-linoleum">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

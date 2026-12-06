"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./motion/MotionProvider";

gsap.registerPlugin(ScrollTrigger);

type Item = { quote: string; name: string; role: string };

/** Card colours from the stairwell palette, with tints of Sockel, Linoleum and Messing for range. */
const THEMES = [
  "bg-emaille text-tinte",
  "bg-linoleum text-emaille",
  "bg-[#c6d6d4] text-tinte",
  "bg-[#ecd3a4] text-tinte",
  "bg-sockel text-emaille",
  "bg-[#e7bfae] text-tinte",
  "bg-putz text-tinte",
];
/** Fixed, hand-picked tilts: random ones would differ between server and client. */
const TILTS = [-4, 3, -2.5, 4.5, -3.5, 2, -5, 3.5];

/**
 * A fanned deck of quote cards. On md and up the cards overlap; pointing at one (or
 * focusing it) straightens it and pushes the cards before it left and after it right,
 * so it stands on its own. The active card is picked from the pointer's position over
 * the resting layout, not from what is under it, so the deck never flickers while the
 * cards move. On phones the cards sit side by side in a swipeable row.
 *
 * Scrolling plays the same show for visitors who never hover: as the deck comes into
 * view the cards fan out from a pile, then a highlight walks across them card by card.
 * Scrolling back up runs it in reverse. A hovering pointer always takes precedence.
 */
export function TestimonialDeck({ items }: { items: Item[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [swept, setSwept] = useState<number | null>(null);
  const active = hovered ?? swept;
  const deck = useRef<HTMLUListElement>(null);
  const mid = (items.length - 1) / 2;
  const count = items.length;

  useEffect(() => {
    const el = deck.current;
    if (!el || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        end: "bottom 12%",
        onUpdate: ({ progress: p }) => {
          // 0 to 0.25: fan out from the pile. 0.3 to 0.92: the highlight walks left to right.
          const spread = gsap.parseEase("power2.out")(Math.min(1, p / 0.25));
          el.style.setProperty("--spread", spread.toFixed(3));
          const t = (p - 0.3) / 0.62;
          setSwept(t < 0 || t >= 1 ? null : Math.min(count - 1, Math.floor(t * count)));
        },
      });
      el.style.setProperty("--spread", "0");
      st.refresh();
      return () => {
        el.style.removeProperty("--spread");
        setSwept(null);
      };
    });
    return () => mm.revert();
  }, [count]);

  const pick = (clientX: number) => {
    const el = deck.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const css = getComputedStyle(el);
    const step = parseFloat(css.getPropertyValue("--step"));
    if (!step) return; // phone layout: a plain swipeable row
    const width = parseFloat(css.getPropertyValue("--w")) || step;
    const x = clientX - (box.left + box.width / 2);
    // Stay on the active card while the pointer is over its (straightened) face.
    if (hovered !== null && Math.abs(x - (hovered - mid) * step) <= width / 2) return;
    const i = Math.round(x / step + mid);
    setHovered(i < 0 || i >= items.length ? null : i);
  };

  return (
    <ul
      ref={deck}
      className="deck"
      data-has-active={active !== null || undefined}
      onPointerMove={(e) => e.pointerType === "mouse" && pick(e.clientX)}
      onPointerLeave={() => setHovered(null)}
    >
      {items.map((item, i) => {
        const dir = active === null || i === active ? 0 : i < active ? -1 : 1;
        const style = { "--offset": i - mid, "--dir": dir, "--tilt": `${TILTS[i % TILTS.length]}deg`, zIndex: i === active ? 40 : i + 1 } as CSSProperties;
        return (
          <li
            key={i}
            tabIndex={0}
            style={style}
            data-active={i === active || undefined}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
            className={`deck-card flex flex-col justify-between rounded-[1.4rem] p-6 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55)] ${THEMES[i % THEMES.length]}`}
          >
            <blockquote className="text-[1.2rem] leading-snug tracking-[-0.01em]">“{item.quote}”</blockquote>
            <p className="mt-6 text-sm leading-tight">
              <span className="block font-semibold">{item.name}</span>
              <span className="block opacity-75">{item.role}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}

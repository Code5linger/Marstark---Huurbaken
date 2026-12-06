"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./MotionProvider";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sticky cards that pile up as you scroll. Each child <li data-stack-card> sticks a little
 * lower than the one before it (CSS); this adds the depth: a card shrinks back and dims
 * while the cards after it slide over, so the pile reads as a deck.
 */
export function StackingCards({ children, className = "" }: { children: ReactNode; className?: string }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", el);
      if (cards.length < 2) return;
      const last = cards[cards.length - 1];
      const stickTop = (c: HTMLElement) => parseFloat(getComputedStyle(c).top) || 0;
      cards.slice(0, -1).forEach((card, i) => {
        const depth = cards.length - 1 - i;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: card,
              start: () => `top ${stickTop(card)}px`,
              endTrigger: last,
              end: () => `top ${stickTop(last)}px`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .to(card.querySelector("[data-stack-inner]"), { scale: 1 - depth * 0.045 }, 0)
          .to(card.querySelector("[data-stack-dim]"), { opacity: Math.min(0.5, 0.18 * depth) }, 0);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <ul ref={list} className={className}>
      {children}
    </ul>
  );
}

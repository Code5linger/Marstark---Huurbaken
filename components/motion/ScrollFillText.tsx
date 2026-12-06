"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./MotionProvider";

gsap.registerPlugin(ScrollTrigger);

/**
 * A large statement that "writes itself" as you scroll: every word starts faint and fills
 * in, one after another, and small rounded photos open up between the words. Scrolling
 * back up empties it again. `{key}` tokens in the text place the photos from `images`.
 * Without scripts or with reduced motion it is simply the full sentence.
 */
export function ScrollFillText({ text, images, className = "" }: { text: string; images: Record<string, string>; className?: string }) {
  const root = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const parts = gsap.utils.toArray<HTMLElement>("[data-fill]", el);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 40%", scrub: 0.6 },
      });
      parts.forEach((part, i) => {
        if (part.dataset.fill === "img") {
          tl.fromTo(part, { width: 0, opacity: 0, scale: 0.6 }, { width: "1.9em", opacity: 1, scale: 1, duration: 2, ease: "power2.out" }, i);
        } else {
          tl.fromTo(part, { opacity: 0.14 }, { opacity: 1, duration: 1.4 }, i);
        }
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const tokens = text.split(/(\{\w+\})/).filter(Boolean);
  return (
    <p ref={root} className={className}>
      {tokens.map((token, ti) => {
        const key = token.match(/^\{(\w+)\}$/)?.[1];
        if (key && images[key]) {
          return (
            <span
              key={ti}
              data-fill="img"
              aria-hidden="true"
              className="relative mx-[0.12em] inline-block h-[0.78em] w-[1.9em] translate-y-[0.06em] overflow-hidden rounded-full align-baseline"
            >
              <Image src={images[key]} alt="" fill sizes="120px" className="object-cover" />
            </span>
          );
        }
        return (
          <Fragment key={ti}>
            {token.split(/(\s+)/).map((w, wi) =>
              /^\s+$/.test(w) || !w ? (
                w
              ) : (
                <span key={wi} data-fill="word">
                  {w}
                </span>
              ),
            )}
          </Fragment>
        );
      })}
    </p>
  );
}

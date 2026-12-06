"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Logo } from "../Logo";
import { getLenis } from "./MotionProvider";
import { REVEAL_EVENT } from "./HeroScrub";

export const INTRO_KEY = "hb-intro";

/**
 * Runs before paint (inline in <head>): only first visits in a session,
 * and never for visitors who prefer reduced motion, get the intro.
 * `hero-pending` keeps the hero's two halves hidden until their slide-in starts.
 */
export const introScript = `try{var d=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("hero-pending");if(!sessionStorage.getItem("${INTRO_KEY}"))d.classList.add("intro")}}catch(e){}`;

/**
 * Opening sequence: the logo rises into view, a brass line fills while the counter runs
 * to 100, then the panel lifts away and the hero slides in.
 * About two seconds; any click or key press skips it.
 */
export function Preloader({ label }: { label: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || !html.classList.contains("intro")) return;

    const lenis = getLenis();
    lenis?.stop();

    const counter = el.querySelector<HTMLElement>("[data-count]")!;
    const bar = el.querySelector<HTMLElement>("[data-bar]")!;
    const progress = { v: 0 };

    const finish = () => {
      html.classList.remove("intro");
      el.style.display = "none";
      lenis?.start();
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
    };

    const tl = gsap.timeline({ onComplete: finish });
    tl.from("[data-pre-mark]", { yPercent: 110, duration: 0.9, ease: "expo.out" })
      .to(
        progress,
        {
          v: 100,
          duration: 1.1,
          ease: "power2.inOut",
          onUpdate: () => {
            const v = Math.round(progress.v);
            counter.textContent = String(v).padStart(3, "0");
            bar.style.transform = `scaleX(${progress.v / 100})`;
          },
        },
        "<0.1",
      )
      .to("[data-pre-inner]", { autoAlpha: 0, y: -24, duration: 0.45, ease: "power2.in" }, "+=0.1")
      .to(el, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, "<0.2")
      // Hand over to the hero, which slides its two halves in.
      .add(() => window.dispatchEvent(new Event(REVEAL_EVENT)), "<0.35");

    const skip = () => tl.progress(1);
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });

    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      tl.kill();
    };
  }, []);

  return (
    <div ref={root} className="preloader" role="status" aria-label={label}>
      <div data-pre-inner className="flex flex-col items-center">
        <span className="block overflow-hidden">
          <span data-pre-mark className="block">
            <Logo light className="h-12 sm:h-14" />
          </span>
        </span>
        <div className="mt-10 flex items-center gap-5" aria-hidden="true">
          <span className="pre-bar">
            <span data-bar />
          </span>
          <span data-count className="w-[3ch] font-plate text-sm tabular-nums text-emaille/70">
            000
          </span>
        </div>
      </div>
    </div>
  );
}

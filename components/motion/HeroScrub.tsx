"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./MotionProvider";

gsap.registerPlugin(ScrollTrigger);

/** Fired by the preloader when its panel has lifted; the hero waits for it on first visits. */
export const REVEAL_EVENT = "hb:reveal";

const VIDEO = { desktop: "/media/hero-aerial.mp4", mobile: "/media/hero-aerial-960.mp4", poster: "/media/hero-aerial-poster.jpg" };

type Props = {
  eyebrow: string;
  title: string;
  lead: string;
  cardLabel: string;
  caption: string;
  cta: string;
  ctaHref: string;
  secondary: string;
  secondaryHref: string;
  trust: string;
  trustHref: string;
  points: string[];
  scroll: string;
};

// Runs before paint on the client, so the intro's start state never flashes on client navigation.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Scroll-scrubbed hero. On load the headline slides in from the left and the action card
 * from the right. While the section is pinned, scrolling down plays the aerial footage
 * forward and pushes the two halves out to their sides; scrolling up plays it backward
 * and brings them back. The footage ends exactly when both halves have left the screen.
 */
export function HeroScrub(p: Props) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // Intro: the two halves come in from their sides.
  useIsoLayoutEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el) return;
    if (prefersReducedMotion()) {
      html.classList.remove("hero-pending");
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap
        .timeline({ paused: true, defaults: { duration: 1.3, ease: "expo.out" } })
        .fromTo("[data-hero-left]", { xPercent: -40, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1 })
        .fromTo("[data-hero-right]", { xPercent: 40, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1 }, "<0.12")
        .fromTo("[data-hero-hint]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, "-=0.6");
      tl.progress(0);
      html.classList.remove("hero-pending");
      if (html.classList.contains("intro")) {
        const go = () => tl.play();
        window.addEventListener(REVEAL_EVENT, go, { once: true });
        const failsafe = window.setTimeout(go, 6000); // never leave the hero empty
        return () => {
          window.removeEventListener(REVEAL_EVENT, go);
          window.clearTimeout(failsafe);
        };
      }
      tl.play();
    }, el);
    return () => ctx.revert();
  }, []);

  // Scroll: halves move out to the sides, footage follows the scroll position.
  useEffect(() => {
    const el = root.current;
    const v = video.current;
    if (!el || !v) return;
    const reduced = prefersReducedMotion();
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData) return; // the poster frame stays

    // Load the whole file up front: seeking inside a fully buffered blob is what makes
    // backward scrubbing smooth. Phones get the lighter 960 px encode.
    const src = window.matchMedia("(max-width: 767px)").matches ? VIDEO.mobile : VIDEO.desktop;
    let objectUrl: string | null = null;
    const aborter = new AbortController();
    fetch(src, { signal: aborter.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        v.src = objectUrl;
      })
      .catch(() => {
        if (!aborter.signal.aborted) v.src = src; // stream it instead
      });

    // iOS only paints seeks on a video that has been started once.
    const prime = () => v.play().then(() => v.pause()).catch(() => {});
    v.addEventListener("loadeddata", prime, { once: true });

    let target = 0;
    let current = 0;
    const tick = () => {
      if (!v.duration || v.readyState < 2) return;
      // Ease towards the scroll position; skip while a seek is still decoding.
      current += (target - current) * 0.2;
      if (Math.abs(target - current) < 0.002) current = target;
      if (!v.seeking && Math.abs(v.currentTime - current) > 1 / 60) v.currentTime = current;
    };
    gsap.ticker.add(tick);

    const ctx = gsap.context(() => {
      const left = el.querySelector<HTMLElement>("[data-hero-left]")!;
      const right = el.querySelector<HTMLElement>("[data-hero-right]")!;
      // Far enough to clear the viewport edge, measured again on resize.
      const outLeft = () => -(left.getBoundingClientRect().right + 48);
      const outRight = () => window.innerWidth - right.getBoundingClientRect().left + 48;

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              target = self.progress * (v.duration || 0);
            },
          },
        })
        .fromTo(left, { x: 0 }, { x: outLeft, duration: 1 }, 0)
        .fromTo(right, { x: 0 }, { x: outRight, duration: 1 }, 0)
        .to("[data-hero-hint]", { autoAlpha: 0, duration: 0.12, ease: "none" }, 0)
        .fromTo("[data-hero-shade]", { opacity: 1 }, { opacity: 0.45, duration: 1, ease: "none" }, 0);
    }, el);

    return () => {
      aborter.abort();
      gsap.ticker.remove(tick);
      v.removeEventListener("loadeddata", prime);
      ctx.revert();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <section ref={root} data-dark data-cta-zone className="hero-scrub relative -mt-18 h-[260vh] bg-tinte md:h-[300vh]" aria-labelledby="hero-title">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Decorative footage; the poster is the first frame, so nothing jumps when it loads */}
        <video
          ref={video}
          className="absolute inset-0 h-full w-full object-cover"
          poster={VIDEO.poster}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
        />
        <div data-hero-shade aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-tinte/85 via-tinte/35 to-tinte/30" />

        <div className="shell relative flex h-full items-end pb-10 pt-24 text-emaille sm:pb-20 sm:pt-28 md:items-center md:pb-0">
          <div className="grid w-full items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            {/* Left half: the statement */}
            <div data-hero-left data-hero-part className="will-change-transform">
              <p className="font-plate text-xs uppercase tracking-[0.18em] text-emaille/80 sm:text-sm">{p.eyebrow}</p>
              <h1
                id="hero-title"
                className="mt-4 max-w-3xl text-[2.1rem] leading-[1.02] tracking-[-0.025em] [text-shadow:0_2px_30px_rgb(0_0_0/0.35)] sm:text-6xl lg:text-[4.6rem]"
              >
                {p.title}
              </h1>
              <p className="mt-4 max-w-xl text-base text-emaille/85 sm:mt-5 sm:text-lg">{p.lead}</p>
            </div>

            {/* Right half: the actions, weighted to balance the headline */}
            <div data-hero-right data-hero-part className="will-change-transform lg:justify-self-end">
              <div className="w-full rounded-[1.75rem] border border-emaille/15 bg-tinte/45 p-5 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)] backdrop-blur-xl sm:p-8 lg:max-w-[34rem] lg:p-10">
                <p className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-[0.12em] text-emaille/85">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-messing" />
                  {p.cardLabel}
                </p>
                <p className="mt-5 hidden font-serif text-2xl leading-snug tracking-[-0.01em] sm:block lg:text-[1.9rem]">{p.caption}</p>
                <ul className="mt-6 hidden gap-2.5 text-[1.0625rem] text-emaille/85 sm:grid">
                  {p.points.map((point) => (
                    <li key={point} className="flex items-center gap-3">
                      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 flex-none text-messing" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 8.5l3.2 3L13 4.5" />
                      </svg>
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-4 sm:mt-8">
                  <Link href={p.ctaHref} className="btn btn-primary btn-on-dark sm:min-h-14 sm:px-8 sm:text-[1.0625rem]">
                    <span>{p.cta}</span> <span aria-hidden="true">→</span>
                  </Link>
                  <Link href={p.secondaryHref} className="arrow-link font-semibold sm:text-[1.0625rem]">
                    {p.secondary} <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <p className="mt-8 hidden border-t border-emaille/15 pt-5 text-[0.95rem] text-emaille/75 sm:block">
                  <a href={p.trustHref} className="u-link">
                    {p.trust}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div data-hero-hint aria-hidden="true" className="hero-hint pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-emaille/70 md:flex">
          <span className="font-plate text-[0.7rem] uppercase tracking-[0.2em]">{p.scroll}</span>
          <span className="hero-hint-line" />
        </div>
      </div>
    </section>
  );
}

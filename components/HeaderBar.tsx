"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import type { Locale } from "@/lib/i18n";
import { Logo } from "./Logo";
import { LanguageSwitch } from "./LanguageSwitch";
import { getLenis, prefersReducedMotion } from "./motion/MotionProvider";

export type MenuLink = { href: string; label: string; image: string };

type Labels = {
  skip: string;
  home: string;
  main: string;
  menu: string;
  close: string;
  cta: string;
  switchTo: string;
  switchToShort: string;
  language: string;
  contact: string;
  privacy: string;
  privacyHref: string;
  ctaHref: string;
  homeHref: string;
  phone: string;
  email: string;
  address: string;
};

export function HeaderBar({ locale, links, inline, t }: { locale: Locale; links: MenuLink[]; inline: MenuLink[]; t: Labels }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState(0);
  const [pastTop, setPastTop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [ctaInView, setCtaInView] = useState(true);
  const pathname = usePathname();
  const menuId = useId();
  const overlay = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const onRequestPage = pathname === t.ctaHref;

  // Hide the bar while reading downwards, bring it back on any upward scroll.
  useEffect(() => {
    let last = window.scrollY;
    // The bar is transparent: its text turns light over dark sections (anything marked data-dark).
    const probe = () => {
      const darks = document.querySelectorAll<HTMLElement>("main [data-dark], footer[data-dark]");
      let dark = false;
      darks.forEach((d) => {
        const r = d.getBoundingClientRect();
        if (r.top <= 36 && r.bottom >= 36 && r.left <= 40 && r.right >= 40) dark = true;
      });
      setOnDark(dark);
    };
    const onScroll = () => {
      const y = window.scrollY;
      setPastTop(y > window.innerHeight * 0.6);
      setScrolled(y > 24);
      probe();
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 160);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", probe);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", probe);
    };
  }, [pathname]);

  // One primary button per view: the phone dock stands aside while a block with its own
  // call to action (hero, closing CTA, footer) is on screen. Re-collected per page.
  useEffect(() => {
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setCtaInView(visible.size > 0);
    });
    document.querySelectorAll("[data-cta-zone]").forEach((z) => io.observe(z));
    return () => io.disconnect();
  }, [pathname]);

  const showDock = pastTop && !ctaInView && !open;
  const light = open || onDark;
  // Transparent at the top; once scrolling, a light veil of the section colour keeps the links legible.
  const barTone = open || !scrolled ? "bg-transparent" : onDark ? "bg-tinte/25 backdrop-blur-md" : "bg-putz/55 backdrop-blur-md";

  // Build the open/close timeline once.
  useEffect(() => {
    const el = overlay.current;
    if (!el) return;
    const fast = prefersReducedMotion();
    const ctx = gsap.context(() => {
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.inOut" } })
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: fast ? 0 : 0.9 })
        .from("[data-menu-link]", { yPercent: 110, duration: fast ? 0 : 1, ease: "expo.out", stagger: 0.06 }, fast ? 0 : 0.35)
        .from("[data-menu-fade]", { autoAlpha: 0, y: 20, duration: fast ? 0 : 0.8, ease: "expo.out", stagger: 0.06 }, fast ? 0 : 0.55);
      tl.current.eventCallback("onReverseComplete", () => gsap.set(el, { visibility: "hidden" }));
    }, el);
    return () => ctx.revert();
  }, []);

  // Open/close side effects: animation, scroll lock, inert page, focus.
  useEffect(() => {
    const page = [document.getElementById("main"), document.querySelector("footer")].filter(Boolean) as HTMLElement[];
    if (open) {
      tl.current?.timeScale(1).play();
      getLenis()?.stop();
      document.documentElement.classList.add("menu-open");
      page.forEach((p) => (p.inert = true));
      const first = overlay.current?.querySelector<HTMLElement>("[data-menu-link]");
      window.setTimeout(() => first?.focus({ preventScroll: true }), 350);
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
    tl.current?.timeScale(1.6).reverse();
    getLenis()?.start();
    document.documentElement.classList.remove("menu-open");
    page.forEach((p) => (p.inert = false));
  }, [open]);

  // Navigating closes the menu (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  return (
    <>
    <header
      className={`sticky top-0 z-50 transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
        hidden && !open ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-emaille focus:px-3 focus:py-2">
        {t.skip}
      </a>
      <div
        data-dark={light || undefined}
        className={`relative z-50 transition-[background-color,color,backdrop-filter] duration-500 ${barTone} ${light ? "text-emaille" : "text-tinte"}`}
      >
        <div className="shell flex h-18 items-center justify-between gap-4">
          <Link href={t.homeHref} aria-label={t.home} className="flex min-w-0 shrink items-center" onClick={() => open && setOpen(false)}>
            {/* Nudged up: the wordmark's lowercase body sits low in its box, so this lines its letters up with the nav text */}
            <Logo light={light} className="h-[1.3rem] -translate-y-[8%] sm:h-7" />
          </Link>

          <nav aria-label={t.main} className={`hidden items-center gap-7 transition-opacity lg:flex ${open ? "pointer-events-none opacity-0" : ""}`}>
            {inline.map((l) => (
              <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="u-link pt-[2px] text-[0.95rem]">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className={`${light ? "menu-lang" : ""} ${open ? "pointer-events-none invisible" : ""}`}>
              <LanguageSwitch locale={locale} label={t.switchTo} short={t.switchToShort} groupLabel={t.language} />
            </div>
            {/* Not repeated on the form page itself */}
            {onRequestPage ? null : (
              <Link href={t.ctaHref} className={`btn btn-primary hidden min-h-11 px-4 py-2 sm:inline-flex ${open ? "invisible" : ""}`}>
                <span>{t.cta}</span>
              </Link>
            )}
            <button
              ref={button}
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => (open ? close() : setOpen(true))}
              className="burger group flex min-h-11 items-center gap-2.5 rounded-full px-2 text-[0.95rem] font-semibold"
              data-open={open || undefined}
            >
              <span className="relative block w-14 overflow-hidden text-right">
                <span className={`block transition-transform duration-500 ${open ? "-translate-y-full" : ""}`}>{t.menu}</span>
                <span className={`absolute inset-x-0 top-full block transition-transform duration-500 ${open ? "-translate-y-full" : ""}`} aria-hidden={!open}>
                  {t.close}
                </span>
              </span>
              <span aria-hidden="true" className="burger-icon">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>

      {/* Phones: the header has no room for the CTA, so it docks at the bottom once past the hero. */}
      {onRequestPage ? null : (
        <div
          inert={!showDock}
          className={`fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-putz/95 p-3 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] sm:hidden ${
            showDock ? "translate-y-0" : "translate-y-full"
          }`}
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <Link href={t.ctaHref} className="btn btn-primary w-full">
            <span>{t.cta}</span>
          </Link>
        </div>
      )}

      {/* Full-screen menu (a sibling of the header: a transformed parent would trap position:fixed) */}
      <div
        ref={overlay}
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-label={t.menu}
        data-dark
        className="menu-overlay fixed inset-0 z-40 overflow-y-auto bg-sockel text-emaille"
        style={{ visibility: "hidden" }}
      >
        <div className="shell grid min-h-full gap-10 pb-10 pt-28 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pt-32">
          <nav aria-label={t.menu} className="flex flex-col justify-center">
            <ul onMouseLeave={() => setActive(links.findIndex((l) => l.href === pathname))}>
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden border-b border-emaille/12 first:border-t">
                  <Link
                    href={l.href}
                    data-menu-link
                    aria-current={pathname === l.href ? "page" : undefined}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => pathname === l.href && close()}
                    className="menu-link group flex items-baseline gap-4 py-3 focus-visible:-outline-offset-4 sm:gap-6 sm:py-4"
                  >
                    <span aria-hidden="true" className="font-plate text-xs text-messing sm:text-sm">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-serif text-[2.4rem] leading-[1.05] tracking-[-0.02em] sm:text-6xl lg:text-[4.6rem]">{l.label}</span>
                    <span aria-hidden="true" className="menu-arrow ml-auto self-center text-2xl text-messing sm:text-3xl">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col justify-between gap-10">
            <div data-menu-fade className="relative hidden aspect-[4/5] max-h-[56vh] overflow-hidden rounded-2xl lg:block">
              {links.map((l, i) => (
                <Image
                  key={l.image + i}
                  src={l.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 34vw, 0px"
                  className={`object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
                    i === Math.max(active, 0) ? "scale-100 opacity-100" : "scale-110 opacity-0"
                  }`}
                />
              ))}
            </div>
            <div className="grid gap-8 text-[0.95rem] sm:grid-cols-2">
              <div data-menu-fade>
                <p className="font-semibold text-emaille">{t.contact}</p>
                <ul className="mt-2 space-y-1 text-emaille/75">
                  <li>{t.address}</li>
                  <li>{t.phone}</li>
                  <li>{t.email}</li>
                </ul>
              </div>
              <div data-menu-fade className="flex flex-col gap-3 sm:items-end">
                <div className="menu-lang">
                  <LanguageSwitch locale={locale} label={t.switchTo} short={t.switchToShort} groupLabel={t.language} />
                </div>
                <Link href={t.privacyHref} className="u-link text-emaille/75">
                  {t.privacy}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

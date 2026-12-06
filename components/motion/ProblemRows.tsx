"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "./MotionProvider";

type Item = { title: string; text: string; tags: string[] };

/**
 * The problems as large rows. With a mouse, pointing at a row pops up a photo that trails
 * the cursor, and the row's tags drop in from above and bounce to rest on the row's floor
 * like things under gravity; leaving the row lets them fall through. On touch screens,
 * with reduced motion or without scripts, the tags simply sit under the text.
 */
export function ProblemRows({ items, images }: { items: Item[]; images: string[] }) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ul = list.current;
    if (!ul || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (pointer: fine) and (min-width: 768px)", () => {
      ul.dataset.hover = "on";
      const rows = Array.from(ul.querySelectorAll<HTMLElement>("[data-row]"));
      const follower = ul.querySelector<HTMLElement>("[data-follower]")!;
      const shots = Array.from(follower.querySelectorAll<HTMLElement>("[data-shot]"));
      const moveX = gsap.quickTo(follower, "x", { duration: 0.6, ease: "power3.out" });
      const moveY = gsap.quickTo(follower, "y", { duration: 0.6, ease: "power3.out" });
      gsap.set(follower, { autoAlpha: 0, scale: 0.6, rotate: -6 });
      let current = -1;

      const rand = gsap.utils.random;
      const drop = (row: HTMLElement) => {
        const box = row.querySelector<HTMLElement>("[data-pills]")!;
        const pills = Array.from(box.querySelectorAll<HTMLElement>("[data-pill]"));
        const W = box.clientWidth;
        const H = box.clientHeight;
        // Work out where each tag comes to rest: side by side on the floor, the overflow on top.
        let x = W * 0.3 + rand(-20, 30);
        let layer = 0;
        const rests = pills.map((p) => {
          const w = p.offsetWidth;
          const h = p.offsetHeight;
          if (x + w > W - 16) {
            layer += 1;
            x = W * 0.36 + rand(0, 60);
          }
          const rest = { x, y: H - h - 14 - layer * (h - 4), r: layer ? rand(-14, 14) : rand(-7, 7) };
          x += w + rand(4, 14);
          return rest;
        });
        gsap.killTweensOf(pills);
        pills.forEach((p, i) => {
          const r = rests[i];
          gsap.set(p, { autoAlpha: 1 });
          gsap.fromTo(p, { x: r.x + rand(-40, 40) }, { x: r.x, duration: 0.9, ease: "power2.out", delay: i * 0.08 });
          gsap.fromTo(
            p,
            { y: -H - 80, rotate: rand(-55, 55) },
            { y: r.y, rotate: r.r, duration: rand(1, 1.35), ease: "bounce.out", delay: i * 0.08 + rand(0, 0.05) },
          );
        });
      };
      const release = (row: HTMLElement) => {
        const box = row.querySelector<HTMLElement>("[data-pills]")!;
        const pills = box.querySelectorAll<HTMLElement>("[data-pill]");
        gsap.killTweensOf(pills);
        gsap.to(pills, {
          y: `+=${box.clientHeight + 60}`,
          rotate: () => `+=${rand(-30, 30)}`,
          duration: 0.55,
          ease: "power2.in",
          stagger: 0.03,
          onComplete: () => gsap.set(pills, { autoAlpha: 0 }),
        });
      };

      const activate = (i: number) => {
        if (i === current) return;
        if (current >= 0) {
          release(rows[current]);
          rows[current].removeAttribute("data-active");
        }
        current = i;
        if (i < 0) {
          gsap.to(follower, { autoAlpha: 0, scale: 0.6, rotate: -6, duration: 0.35, ease: "power2.in" });
          return;
        }
        rows[i].dataset.active = "";
        shots.forEach((s, si) =>
          gsap.to(s, { autoAlpha: si === i ? 1 : 0, scale: si === i ? 1 : 1.15, duration: 0.5, ease: "power2.out" }),
        );
        gsap.to(follower, { autoAlpha: 1, scale: 1, rotate: gsap.utils.random(-5, 5), duration: 0.5, ease: "back.out(1.6)" });
        drop(rows[i]);
      };

      const onMove = (e: PointerEvent) => {
        const box = ul.getBoundingClientRect();
        // The photo trails just right of the cursor.
        moveX(e.clientX - box.left + 28);
        moveY(e.clientY - box.top - follower.offsetHeight / 2);
        const i = rows.findIndex((r) => {
          const b = r.getBoundingClientRect();
          return e.clientY >= b.top && e.clientY < b.bottom;
        });
        activate(i);
      };
      const onLeave = () => activate(-1);
      ul.addEventListener("pointermove", onMove);
      ul.addEventListener("pointerleave", onLeave);
      return () => {
        ul.removeEventListener("pointermove", onMove);
        ul.removeEventListener("pointerleave", onLeave);
        rows.forEach((r) => r.removeAttribute("data-active"));
        delete ul.dataset.hover;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={list} className="problem-rows relative mt-12 md:mt-16">
      <ul className="border-t-2 border-tinte">
      {items.map((item, i) => (
        <li key={item.title} data-row className="problem-row relative overflow-hidden border-b border-rule">
          <div className="grid gap-3 py-7 md:grid-cols-[4rem_1.2fr_1fr] md:gap-8 md:py-9">
            <span className="problem-num font-plate text-sm text-tinte-soft md:pt-3">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="problem-title text-[1.75rem] leading-[1.08] tracking-[-0.015em] sm:text-4xl lg:text-[2.9rem]">{item.title}</h3>
            <p className="max-w-md text-tinte-soft md:pt-2">{item.text}</p>
          </div>
          <div data-pills aria-hidden="true" className="problem-pills">
            {item.tags.map((tag) => (
              <span key={tag} data-pill className="problem-pill">
                {tag}
              </span>
            ))}
          </div>
        </li>
      ))}
      </ul>
      {/* The photo that trails the cursor; one image per row, cross-faded */}
      <div data-follower aria-hidden="true" className="problem-follower">
        {images.map((src) => (
          <div key={src} data-shot className="absolute inset-0 opacity-0">
            <Image src={src} alt="" fill sizes="18rem" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./MotionProvider";

gsap.registerPlugin(ScrollTrigger);

type Step = { title: string; text: string; actor: string };

/**
 * The four steps on a rail. Scrolling through the section fills the rail in Linoleum; each
 * step lights up as the fill reaches its node. Horizontal from md up, vertical on phones.
 * Without scripts (or with reduced motion) the rail is full and every step is lit.
 */
export function ProcessRail({ steps, stepLabel, start, startHref }: { steps: Step[]; stepLabel: string; start: string; startHref: string }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = list.current;
    if (!ol || prefersReducedMotion()) return;
    const rail = ol.querySelector<HTMLElement>("[data-rail]")!;
    const items = Array.from(ol.querySelectorAll<HTMLElement>("[data-step]"));
    const nodes = items.map((li) => li.querySelector<HTMLElement>("[data-node]")!);
    let stops: number[] = [];

    // Run the rail from the first node's centre to the last one's, along whichever axis the layout uses.
    const measure = () => {
      const box = ol.getBoundingClientRect();
      const centres = nodes.map((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
      const first = centres[0];
      const lastC = centres[centres.length - 1];
      const horizontal = Math.abs(lastC.x - first.x) > Math.abs(lastC.y - first.y);
      const length = horizontal ? lastC.x - first.x : lastC.y - first.y;
      ol.dataset.axis = horizontal ? "x" : "y";
      Object.assign(rail.style, horizontal
        ? { left: `${first.x}px`, top: `${first.y - 1}px`, width: `${length}px`, height: "2px" }
        : { left: `${first.x - 1}px`, top: `${first.y}px`, width: "2px", height: `${length}px` });
      stops = centres.map((c) => (length ? ((horizontal ? c.x - first.x : c.y - first.y) / length) : 0));
    };

    const paint = (p: number) => {
      ol.style.setProperty("--p", String(p));
      items.forEach((li, i) => (li.dataset.active = String(p >= stops[i] - 0.001)));
    };

    measure();
    paint(0);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: ol,
        start: "top 78%",
        end: "bottom 45%",
        scrub: 0.4,
        onRefresh: (self) => {
          measure();
          paint(self.progress);
        },
        onUpdate: (self) => paint(self.progress),
      });
    }, ol);
    return () => ctx.revert();
  }, []);

  return (
    <ol ref={list} className="process-rail relative mt-14 grid gap-10 md:mt-20 md:grid-cols-4 md:gap-8">
      <span data-rail aria-hidden="true" className="rail absolute left-[1.375rem] top-[1.375rem] h-[calc(100%-4rem)] w-0.5 md:h-0.5 md:w-[calc(75%+0.5rem)]">
        <span className="rail-fill" />
      </span>
      {steps.map((step, i) => (
        <li key={step.title} data-step className="rail-step relative grid grid-cols-[2.75rem_1fr] gap-x-5 md:block">
          <span data-node aria-hidden="true" className="rail-node relative z-10 grid h-11 w-11 place-items-center rounded-full border-2 font-serif text-lg">
            {i + 1}
          </span>
          <div className="rail-body md:mt-8">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-plate uppercase tracking-[0.14em] text-tinte-soft">
                {stepLabel} {i + 1}
              </span>
              <span className="rounded-full border border-tinte/20 px-2.5 py-0.5 text-[0.8rem] text-tinte-soft">{step.actor}</span>
            </p>
            <h3 className="mt-3 text-2xl leading-tight sm:text-[1.7rem]">{step.title}</h3>
            <p className="mt-2 text-tinte-soft">{step.text}</p>
            {i === 0 ? (
              <p className="mt-4">
                <Link href={startHref} className="arrow-link text-[0.95rem] font-semibold">
                  {start} <span aria-hidden="true">→</span>
                </Link>
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

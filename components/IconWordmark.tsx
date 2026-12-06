"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion/MotionProvider";

/*
 * The footer's closing wordmark: "huurbaken" spelled out in hundreds of tiny building
 * pictograms (windows, houses, keys, doors, stairs, bell panels). Hovering pushes the icons
 * away; one click scatters them, a second click drops them under gravity, and after a moment
 * they rebuild the word in about 1.5 s. With reduced motion it is a still drawing.
 * The canvas loop only runs while the wordmark is on screen.
 */

const R = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const C = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

type Role = "f" | "c" | "l"; // icon colour, cut-out (ground), lit window (enamel)
const ICONS: Record<string, [string, Role][]> = {
  window: [[R(4, 4, 40, 40), "f"], [R(10, 10, 12, 12), "c"], [R(26, 10, 12, 12), "l"], [R(10, 26, 12, 12), "c"], [R(26, 26, 12, 12), "c"]],
  house: [["M24 3 45 21v24H3V21z", "f"], [R(18, 29, 12, 16), "c"], [R(20, 14, 8, 8), "l"]],
  key: [[C(15, 24, 12), "f"], [C(15, 24, 5), "c"], ["M25 19h21v9h-4v8h-7v-8h-3v5h-7z", "f"]],
  door: [["M8 46V20a16 16 0 0 1 32 0v26z", "f"], ["M15 46V21a9 9 0 0 1 18 0v25z", "c"], [C(28, 34, 2.6), "f"]],
  stairs: [["M2 46V36h11V26h11V16h11V6h11v40z", "f"]],
  bell: [[R(9, 2, 30, 44), "f"], [C(24, 14, 6), "l"], [C(24, 33, 6), "c"]],
  block: [["M4 46V10L24 2l20 8v36z", "f"], [R(10, 14, 8, 8), "c"], [R(30, 14, 8, 8), "l"], [R(10, 27, 8, 8), "l"], [R(30, 27, 8, 8), "c"], [R(20, 37, 8, 9), "c"]],
  spark: [["M24 2c2 14 8 20 22 22-14 2-20 8-22 22-2-14-8-20-22-22C16 22 22 16 24 2z", "f"]],
};
const WEIGHTS: [string, number][] = [["window", 22], ["house", 20], ["key", 11], ["door", 10], ["stairs", 10], ["bell", 8], ["block", 9], ["spark", 10]];
// A brighter linoleum than the token: the token sits under 3:1 on tinte and the icons would turn to mud.
const TONES: [string, number][] = [["#c4502f", 76], ["#c8963f", 19], ["#f8f6f0", 5]];
const GROUND = "#1c2326";
const LIT = "#f8f6f0";
const WORD = "huurbaken";

type Mode = "idle" | "scatter" | "fall" | "return";
type Particle = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; a: number; va: number; icon: string; tone: string };

export function IconWordmark({ label, className = "" }: { label: string; className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!stage || !cv || !ctx) return;
    const still = prefersReducedMotion();

    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pick = (list: [string, number][]) => {
      let t = list.reduce((a, b) => a + b[1], 0) * rnd();
      for (const [k, w] of list) if ((t -= w) <= 0) return k;
      return list[0][0];
    };

    let W = 0, H = 0, S = 8, dpr = 1;
    let P: Particle[] = [];
    let sprites: Record<string, HTMLCanvasElement> = {};
    let mode: Mode = "idle";
    let modeT = 0;
    const mouse = { x: -1e4, y: -1e4 };
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-satoshi").trim() || "system-ui";
    const font = (px: number) => `700 ${px}px ${family}, system-ui, sans-serif`;

    const sprite = (name: string, tone: string) => {
      const key = name + tone;
      if (sprites[key]) return sprites[key];
      const px = Math.ceil(S * dpr);
      const c = document.createElement("canvas");
      c.width = c.height = px;
      const g = c.getContext("2d")!;
      g.scale(px / 48, px / 48);
      for (const [d, role] of ICONS[name]) {
        g.fillStyle = role === "f" ? tone : role === "l" ? (tone === LIT ? "#c4502f" : LIT) : GROUND;
        g.fill(new Path2D(d));
      }
      return (sprites[key] = c);
    };

    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      cv.width = W * dpr;
      cv.height = H * dpr;
      sprites = {};
      S = Math.max(4.5, Math.min(10, W / 135));
      const step = S * 1.12;
      const o = document.createElement("canvas");
      o.width = W;
      o.height = H;
      const g = o.getContext("2d", { willReadFrequently: true })!;
      g.font = font(100);
      const fs = Math.min((100 * W * 0.98) / g.measureText(WORD).width, H * 1.05);
      g.font = font(fs);
      g.textAlign = "center";
      g.fillText(WORD, W / 2, H * 0.5 + fs * 0.36);
      const data = g.getImageData(0, 0, W, H).data;
      seed = 11;
      const old = P;
      P = [];
      for (let y = step / 2; y < H; y += step)
        for (let x = step / 2; x < W; x += step) {
          if (data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 140) {
            const q = old[P.length];
            P.push({ hx: x, hy: y, x: q ? q.x : x, y: q ? q.y : y, vx: 0, vy: 0, a: 0, va: 0, icon: pick(WEIGHTS), tone: pick(TONES) });
          }
        }
    };

    const setMode = (m: Mode) => {
      mode = m;
      modeT = performance.now();
    };

    const step = (now: number) => {
      const t = now - modeT;
      const half = S / 2;
      if (mode === "fall" && t > 2600) setMode("return");
      if (mode === "return" && t > 1500) setMode("idle");
      const ramp = mode === "return" ? Math.min(1, t / 900) : 1;
      const home = mode === "idle" || mode === "return";
      for (const p of P) {
        if (home) {
          const k = mode === "idle" ? 0.09 : 0.02 + 0.1 * ramp * ramp;
          const damp = mode === "idle" ? 0.78 : 0.8;
          p.vx = (p.vx + (p.hx - p.x) * k) * damp;
          p.vy = (p.vy + (p.hy - p.y) * k) * damp;
          p.va = (p.va - p.a * 0.05) * 0.85;
        } else if (mode === "scatter") {
          p.vx *= 0.955;
          p.vy *= 0.955;
          p.va *= 0.97;
        } else {
          p.vy += 0.55;
          p.vx *= 0.99;
          p.va *= 0.98;
        }
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy), reach = S * 6;
        if (d < reach && d > 0) {
          const f = (1 - d / reach) * (mode === "idle" ? 3.2 : 1.5);
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
          p.va += dx > 0 ? 0.01 : -0.01;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;
        if (!home) {
          if (p.x < half) { p.x = half; p.vx *= -0.5; }
          if (p.x > W - half) { p.x = W - half; p.vx *= -0.5; }
          if (p.y < half) { p.y = half; p.vy *= -0.5; }
          if (p.y > H - half) {
            p.y = H - half;
            p.vy *= mode === "fall" ? -0.32 : -0.5;
            p.vx *= 0.85;
            p.va *= 0.7;
          }
        }
      }
    };

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const p of P) {
        const c = Math.cos(p.a) * dpr, s = Math.sin(p.a) * dpr;
        ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr);
        ctx.drawImage(sprite(p.icon, p.tone), -S / 2, -S / 2, S, S);
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -1e4;
    };
    const onClick = (e: MouseEvent) => {
      const r = stage.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      if (mode === "scatter") {
        setMode("fall");
        for (const p of P) {
          p.vy += rnd() * 2;
          p.va += (rnd() - 0.5) * 0.3;
        }
        return;
      }
      setMode("scatter");
      for (const p of P) {
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) || 1, f = 6 + rnd() * 16;
        p.vx += (dx / d) * f + (rnd() - 0.5) * 8;
        p.vy += (dy / d) * f + (rnd() - 0.5) * 8;
        p.va += (rnd() - 0.5) * 0.5;
      }
    };

    let raf = 0, visible = false, cancelled = false;
    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      step(now);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!still && visible && !raf) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      start();
    });
    const ro = new ResizeObserver(() => {
      layout();
      draw();
    });

    document.fonts.load(font(100)).catch(() => undefined).then(() => {
      if (cancelled) return;
      layout();
      draw();
      ro.observe(stage);
      io.observe(stage);
      if (!still) {
        stage.addEventListener("pointermove", onMove);
        stage.addEventListener("pointerleave", onLeave);
        stage.addEventListener("click", onClick);
      }
    });

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label={label}
      className={`relative h-[clamp(220px,28vw,400px)] cursor-pointer touch-pan-y select-none ${className}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}

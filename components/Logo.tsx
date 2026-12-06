import { useId } from "react";

/*
 * Huurbaken mark: a lowercase "h" drawn as a house. The stem is the h's ascender, the
 * gable is its shoulder and the brass dot is the lit window (the *baken*, beacon).
 * Kept in sync with brand/logo.svg and brand/logo-mark.svg.
 *
 * The wordmark is Satoshi Bold outlined to a path, scaled so the ascender of its "h"
 * runs exactly from the top of the stem to the baseline: mark and text share one
 * top and one baseline, whatever font is loaded.
 */

const INK = "#1c2326";
const ENAMEL = "#f8f6f0";
const BRASS = "#c8963f";
const LINOLEUM = "#9e3f2c";

const STEM = "M3 30V3.5A1.5 1.5 0 0 1 4.5 2h4A1.5 1.5 0 0 1 10 3.5V30z";
const GABLE = "M10 11.4l8.2-6.9a1.5 1.5 0 0 1 1.9 0l8.4 7.1a1.5 1.5 0 0 1 .5 1.1V30h-7V16.4l-2.85-2.4L10 20.4z";
const WORDMARK_X = 40;
const WIDTH = 222.11;
const WORDMARK = "M6.96 30H2.37V2H7V13.82Q7.9 12.42 9.48 11.63Q11.06 10.84 13.02 10.84Q16.41 10.84 18.22 12.88Q20.02 14.91 20.02 18.56V30H15.43V19.65Q15.43 17.35 14.4 16.19Q13.36 15.02 11.55 15.02Q9.41 15.02 8.19 16.36Q6.96 17.69 6.96 19.84ZM36.39 11.41H40.98V30H36.73L36.39 27.52Q35.53 28.83 33.87 29.66Q32.22 30.49 30.37 30.49Q27.17 30.49 25.37 28.48Q23.56 26.46 23.56 23.04V11.41H28.15V21.42Q28.15 26.39 32.1 26.39Q36.39 26.39 36.39 21.16ZM57.58 11.41H62.17V30H57.92L57.58 27.52Q56.72 28.83 55.06 29.66Q53.4 30.49 51.56 30.49Q48.36 30.49 46.55 28.48Q44.75 26.46 44.75 23.04V11.41H49.34V21.42Q49.34 26.39 53.29 26.39Q57.58 26.39 57.58 21.16ZM77.83 11.33V15.59H76.13Q73.58 15.59 72.16 16.94Q70.75 18.3 70.75 20.97V30H66.16V11.45H70.49L70.75 14.16Q71.35 12.73 72.67 11.9Q73.99 11.07 75.8 11.07Q76.77 11.07 77.83 11.33ZM84.45 30H80.2V2H84.79V14.12Q85.69 12.58 87.44 11.69Q89.19 10.81 91.3 10.81Q95.22 10.81 97.53 13.57Q99.84 16.34 99.84 20.82Q99.84 25.15 97.42 27.82Q94.99 30.49 91 30.49Q88.89 30.49 87.24 29.59Q85.58 28.68 84.75 27.1ZM90.06 26.27Q92.47 26.27 93.84 24.71Q95.22 23.15 95.22 20.63Q95.22 18.11 93.82 16.53Q92.43 14.95 90.06 14.95Q87.69 14.95 86.26 16.53Q84.83 18.11 84.83 20.63Q84.83 23.15 86.26 24.71Q87.69 26.27 90.06 26.27ZM108.27 30.49Q105.34 30.49 103.63 28.91Q101.91 27.33 101.91 24.69Q101.91 22.13 103.7 20.59Q105.49 19.05 108.8 18.78L114.37 18.37V17.96Q114.37 14.42 110.53 14.42Q108.5 14.42 107.41 15.23Q106.32 16.04 106.32 17.51H102.4Q102.4 14.49 104.68 12.67Q106.96 10.84 110.76 10.84Q114.56 10.84 116.7 12.88Q118.85 14.91 118.85 18.71V30H114.82L114.48 27.25Q113.88 28.68 112.17 29.59Q110.46 30.49 108.27 30.49ZM109.78 27.03Q111.92 27.03 113.17 25.82Q114.41 24.62 114.41 22.47V21.49L110.53 21.8Q106.58 22.17 106.58 24.51Q106.58 27.03 109.78 27.03ZM127.24 30H122.69V2H127.24V19.2L134.47 11.41H140.23L133.15 18.78L140.08 30H134.81L129.95 22.17L127.24 24.99ZM150.42 30.49Q146.28 30.49 143.65 27.76Q141.02 25.03 141.02 20.7Q141.02 16.34 143.59 13.59Q146.17 10.84 150.27 10.84Q154.45 10.84 156.92 13.42Q159.38 16 159.38 20.37V21.76L145.38 21.8Q145.91 26.73 150.5 26.73Q154.38 26.73 155.2 23.98H159.46Q158.85 27.03 156.47 28.76Q154.08 30.49 150.42 30.49ZM150.31 14.61Q146.17 14.61 145.49 18.86H154.83Q154.83 16.94 153.6 15.77Q152.38 14.61 150.31 14.61ZM166.91 30H162.32V11.41H166.57L166.95 13.82Q167.81 12.42 169.39 11.63Q170.97 10.84 172.89 10.84Q176.35 10.84 178.16 12.88Q179.97 14.91 179.97 18.56V30H175.38V19.65Q175.38 17.35 174.34 16.19Q173.31 15.02 171.46 15.02Q169.35 15.02 168.13 16.38Q166.91 17.73 166.91 19.99Z";

function MarkShapes({ body }: { body: string }) {
  // A per-instance id: a gradient shared by id breaks when its first copy is display:none (the preloader).
  const id = `hb-g${useId().replace(/:/g, "")}`;
  return (
    <>
      <defs>
        <linearGradient id={id} x1="10" y1="4" x2="29" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={BRASS} />
          <stop offset="1" stopColor={LINOLEUM} />
        </linearGradient>
      </defs>
      <path d={STEM} fill={body} className="transition-[fill] duration-500" />
      <path d={GABLE} fill={`url(#${id})`} />
      <circle cx="16.8" cy="25.4" r="2.5" fill={BRASS} />
    </>
  );
}

/** Mark only. `light` turns the stem enamel white for dark backgrounds. */
export function LogoMark({ className, title, light = false }: { className?: string; title?: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <MarkShapes body={light ? ENAMEL : "#2d4852"} />
    </svg>
  );
}

/**
 * Mark and wordmark as one drawing, so they can never drift out of alignment. Height sets the size.
 * Decorative unless `title` is given (inside a labelled link, leave it out).
 */
export function Logo({ className = "h-8 sm:h-9", light = false, title }: { className?: string; light?: boolean; title?: string }) {
  const body = light ? ENAMEL : INK;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} 32`}
      className={`block w-auto ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <MarkShapes body={body} />
      <path transform={`translate(${WORDMARK_X} 0)`} d={WORDMARK} fill={body} className="transition-[fill] duration-500" />
    </svg>
  );
}

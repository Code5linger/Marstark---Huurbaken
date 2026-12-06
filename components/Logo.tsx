/**
 * Huurbaken mark: a gable (the rental building) with a lit round window (the beacon)
 * throwing two beams of light. Kept in sync with brand/logo-mark.svg.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path d="M3 30V13.6L16 2.5l13 11.1V30z" fill="#2d4852" />
      <path d="M16 14.5 0 10.6v7.8zM16 14.5l16-3.9v7.8z" fill="#b48a3c" opacity="0.55" />
      <circle cx="16" cy="14.5" r="4.6" fill="#b48a3c" />
      <circle cx="16" cy="14.5" r="2" fill="#f8f6f0" />
      <path d="M12.5 30v-7.2h7V30z" fill="#f8f6f0" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <LogoMark className="h-8 w-8" />
      <span className="font-serif text-[1.4rem] sm:text-[1.6rem] leading-none font-medium tracking-[-0.015em]">huurbaken</span>
    </span>
  );
}

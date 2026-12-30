import { LOGO } from "./logo-paths";

/** Capitals take the text colour; the flame is always lit. */
export function Logo({ className, title }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox={LOGO.viewBox} fill="currentColor" fillRule="evenodd" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      {LOGO.letters.map((d, i) => (
        <path key={i} d={d} fill={i === LOGO.flame ? "#ff5a1f" : undefined} />
      ))}
    </svg>
  );
}

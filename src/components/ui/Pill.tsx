import Link from "next/link";

function Arrow() {
  return (
    <span className="pill-dot">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  );
}

export function Pill({ href, children, outside }: { href: string; children: React.ReactNode; outside?: boolean }) {
  const inner = (
    <>
      <Arrow />
      {children}
    </>
  );
  return outside ? (
    <a className="pill" href={href} target="_blank" rel="noopener noreferrer">
      {inner}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <Link className="pill" href={href}>
      {inner}
    </Link>
  );
}

// The site's mark: a command-line prompt (>_) in paper on the brick
// accent, the colours of the "Get in touch" button. Beside my name in the
// header; app/icon.svg is the same drawing as the favicon.
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <g fill="none" stroke="var(--on-accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="m9 11 5 5-5 5" />
        <path d="M16.5 22h7" />
      </g>
    </svg>
  );
}

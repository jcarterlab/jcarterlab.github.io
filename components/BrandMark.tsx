import { GITHUB_MARK } from "@/components/TechLogos";

// The GitHub and LinkedIn marks on the home page's contact cards, each in
// its brand's own colour (LinkedIn's blue, GitHub's black, our ink): never
// recoloured to the brick accent. GitHub's is its official mark (the
// same one as in the technology logos); LinkedIn's "in" is drawn here,
// as Simple Icons no longer carries it.
//
// Decorative: the card's text names the site.
export default function BrandMark({ name, className }: { name: "github" | "linkedin"; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      {name === "github" ? (
        <path fill="var(--ink)" d={GITHUB_MARK} />
      ) : (
        <>
          <rect width="24" height="24" rx="3.5" fill="var(--brand-linkedin)" />
          {/* The "in" in the card's own colour, so it reads as cut out. */}
          <circle cx="6.9" cy="6.6" r="1.8" fill="var(--surface)" />
          <rect x="5.3" y="9.4" width="3.2" height="9.6" fill="var(--surface)" />
          <path
            fill="var(--surface)"
            d="M10.6 9.4h3.05v1.35c.45-.85 1.55-1.6 3.15-1.6 3.2 0 3.8 2.1 3.8 4.85V19h-3.2v-4.4c0-1.1-.05-2.5-1.55-2.5s-1.8 1.2-1.8 2.4V19h-3.45Z"
          />
        </>
      )}
    </svg>
  );
}

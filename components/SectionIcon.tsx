// The thin line icon for each section, so they can be told apart at a
// glance: a person for About, a magnifying glass for Case studies and
// a pen for the Blog. Plus the small chevron used in breadcrumbs, a
// briefcase with a tick beside "Open to freelance work" in the hero, and
// on the home page's contact cards an envelope, an arrow for the links that
// leave the site, and the copy and tick marks on the copy button. All on
// a 24px grid in the same line style (stroke set in globals.css).
//
// Decorative: the text next to an icon always says what it is.
export type Section = "about" | "work" | "blog";
type IconName = Section | "chevron" | "available" | "mail" | "copy" | "tick" | "external";

const PATHS: Record<IconName, string[]> = {
  // Head and shoulders.
  about: [
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M4.5 20.5a7.5 7.5 0 0 1 15 0",
  ],
  // A magnifying glass: a closer look at one project. On its own, as a
  // document under it was too small and busy beside the blog's pen.
  work: [
    "M4 10.5a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z",
    "m15.3 15.3 5.2 5.2",
  ],
  // A pen nib writing a line.
  blog: [
    "M15.5 4.5l4 4L9 19l-5 1 1-5L15.5 4.5Z",
    "M13.5 6.5l4 4",
  ],
  chevron: ["m9 6 6 6-6 6"],
  // A briefcase with a tick: available for work.
  available: [
    "M4 7.5h16a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z",
    "M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2",
    "m9 13.75 2 2 4-4",
  ],
  // An envelope with its flap folded down.
  mail: [
    "M4 5.5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1Z",
    "m3.5 6.5 8.5 6.5 8.5-6.5",
  ],
  // Two overlapping sheets.
  copy: [
    "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1Z",
    "M16 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3",
  ],
  tick: ["m5 12.5 4.5 4.5L19 7.5"],
  // An arrow up and out, for links to other sites.
  external: ["M7 17 17 7", "M8.5 7H17v8.5"],
};

export default function SectionIcon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={`section-icon${className ? ` ${className}` : ""}`}
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

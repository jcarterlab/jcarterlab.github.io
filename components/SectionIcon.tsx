// The thin line icon for each section, so they can be told apart at a
// glance: a person for About, a magnifying glass for Case studies and
// a pen for the Blog. Plus the small chevron used in breadcrumbs, a
// briefcase with a tick beside "Open to freelance work" in the hero, a
// belted briefcase and a fork in the road for the home page's
// Experience and Background labels, and on the contact cards (and the
// Contact label) an envelope, an arrow for the links that
// leave the site, one pointing along for those that stay, and the copy and tick marks on the copy button. A
// calendar and a clock mark an article's date and reading time. All on
// a 24px grid in the same line style (stroke set in globals.css).
//
// Decorative: the text next to an icon always says what it is.
export type Section = "about" | "work" | "blog";
type IconName =
  | Section
  | "chevron"
  | "available"
  | "experience"
  | "background"
  | "mail"
  | "copy"
  | "tick"
  | "external"
  | "arrow"
  | "calendar"
  | "clock";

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
  // The home page's labels: each drawn for the word itself, as on a CV,
  // not for my story (code or travel), so it reads at a glance. The
  // briefcase has a belt rather than a tick, to keep it apart from
  // "available" in the hero.
  experience: [
    "M4 7.5h16a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z",
    "M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2",
    "M3 13h18",
  ],
  // A fork in the road: one way taken (with the arrow), the other left
  // dotted. A background is the route someone chose, not just their past
  // (a clock turning back was tried first). Forked at 45 degrees with a
  // large arrowhead; the untaken way is three round dots, since short
  // dashes looked like a solid line at the labels' 18px. Each dot is a
  // tiny circle (radius 0.3) so the stroke makes it a little larger than
  // the line is wide: dots as wide as the line were too faint to see.
  background: [
    "M12 21.5V14",
    "m12 14 7.5-7.5",
    "M13.5 6.5h6v6",
    "M9.6 11.9a0.3 0.3 0 1 0 0.6 0a0.3 0.3 0 1 0 -0.6 0M7.25 9.55a0.3 0.3 0 1 0 0.6 0a0.3 0.3 0 1 0 -0.6 0M4.9 7.2a0.3 0.3 0 1 0 0.6 0a0.3 0.3 0 1 0 -0.6 0",
  ],
  // An envelope with its flap folded down. Well-rounded corners (2.5),
  // softer than the other boxes' 1, so on its green tile it sits easily
  // beside the round GitHub mark and LinkedIn's rounded square.
  mail: [
    "M5.5 5.5h13a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16V8a2.5 2.5 0 0 1 2.5-2.5Z",
    "m4 7.2 8 5.8 8-5.8",
  ],
  // Two overlapping sheets.
  copy: [
    "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1Z",
    "M16 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3",
  ],
  tick: ["m5 12.5 4.5 4.5L19 7.5"],
  // An arrow up and out, for links to other sites.
  external: ["M7 17 17 7", "M8.5 7H17v8.5"],
  // An arrow pointing along, for links to other pages of this site.
  arrow: ["M5 12h14", "m13 6 6 6-6 6"],
  // An article's date and reading time, so that line reads as details
  // at a glance rather than more of the summary above it.
  calendar: [
    "M6 5h12a2.5 2.5 0 0 1 2.5 2.5v10A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5v-10A2.5 2.5 0 0 1 6 5Z",
    "M3.5 10h17",
    "M8 3v4M16 3v4",
  ],
  clock: ["M3.5 12a8.5 8.5 0 1 0 17 0 8.5 8.5 0 0 0-17 0Z", "M12 7.5V12l3 2"],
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

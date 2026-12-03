// The thin line icon for each section, so they can be told apart at a
// glance: a person for About, a briefcase for Case studies and a pen for
// the Blog. Plus the small chevron used in breadcrumbs and the briefcase
// with a tick beside "Open to freelance work" in the hero. All on a 24px
// grid in the same line style (stroke set in globals.css).
//
// Decorative: the text next to an icon always says what it is.
export type Section = "about" | "work" | "blog";
type IconName = Section | "chevron" | "available";

const PATHS: Record<IconName, string[]> = {
  // Head and shoulders.
  about: [
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M4.5 20.5a7.5 7.5 0 0 1 15 0",
  ],
  // A briefcase with a handle and a seam across the middle.
  work: [
    "M4 7.5h16a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z",
    "M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2",
    "M3 12.5h18",
  ],
  // A pen nib writing a line.
  blog: [
    "M15.5 4.5l4 4L9 19l-5 1 1-5L15.5 4.5Z",
    "M13.5 6.5l4 4",
  ],
  chevron: ["m9 6 6 6-6 6"],
  // The Case studies briefcase with a tick in place of its seam.
  available: [
    "M4 7.5h16a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z",
    "M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2",
    "m9 13.75 2 2 4-4",
  ],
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

import { visit, SKIP } from "unist-util-visit";
import type { Root, Element, ElementContent } from "hast";

// Case studies follow the same five steps (problem, what I built, how
// it works, where it is now, what I learned), but each heading is
// written for its own story. A heading starting with one of the fixed labels and a colon,
//
//   ## The problem: Front-desk know-how lives in people's heads
//
// gets that label as a small brick eyebrow with its icon above it, so
// readers can still find the same step in every case study (option C,
// chosen 2026-12-15). Plain text in the heading, rather than a custom
// syntax, so it survives the rich editor and reads sensibly anywhere
// the Markdown is shown as it is. Headings without a known label are
// left alone.

type Label = { text: string; icon: string[] };

// Thin line icons on the same 24px grid and stroke as SectionIcon.tsx.
// They live here, not there, because this step builds HTML, not React.
const LABELS: Label[] = [
  // The first three chosen 2026-12-15 over several rounds of
  // candidates; each had to read clearly at 18px.
  // A striped road barrier: something in the way, to be got past,
  // read the same by business and tech readers (chosen 2026-12-15 over
  // many rounds; signs with a small "!" got lost at 18px and a gauge
  // only read clearly to people in tech). The stripes are what make it
  // a barrier rather than a table. Drawn 1.75 units high, so it sits
  // centred on the text like the others.
  {
    text: "The problem",
    icon: [
      "M3.5 5.25h17v4.5h-17Z",
      "M8.5 5.25l-3 4.5M13.5 5.25l-3 4.5M18.5 5.25l-3 4.5",
      "M6 9.75v8.5M18 9.75v8.5",
      "M4 18.25h4M16 18.25h4",
    ],
  },
  // A gear: making the thing. Five round lobes rather than square
  // teeth, soft like the clipboard's corners and clear at label size
  // (chosen 2026-12-15 from ten gear styles, then 4 to 8 lobes). Its
  // middle sits a quarter unit above the grid's, which looked better
  // centred on the text.
  {
    text: "What I built",
    icon: [
      "M8.91 5.69A3.09 3.09 0 0 1 15.09 5.69A6.8 6.8 0 0 1 16.81 6.94A3.09 3.09 0 0 1 18.72 12.81A6.8 6.8 0 0 1 18.06 14.84A3.09 3.09 0 0 1 13.06 18.47A6.8 6.8 0 0 1 10.94 18.47A3.09 3.09 0 0 1 5.94 14.84A6.8 6.8 0 0 1 5.28 12.81A3.09 3.09 0 0 1 7.19 6.94A6.8 6.8 0 0 1 8.91 5.69Z",
      "M9 11.75a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
    ],
  },
  // Sliders: the settings and moving parts underneath. Big knobs with
  // the track running right up to them (a gap made the short end read
  // as a separate dash), each well in from its nearer end so both ends
  // of both tracks show at 18px.
  {
    text: "How it works",
    icon: [
      "M3 6.5h7.65M16.65 6.5H21",
      "M3 17.5h4.35M13.35 17.5H21",
      "M10.65 6.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
      "M7.35 17.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
    ],
  },
  // A flag: the milestone reached so far.
  { text: "Where it is now", icon: ["M5 21V4", "M5 4h12l-2.5 4 2.5 4H5"] },
  // A lightbulb: the lesson taken away (added 2026-12-15).
  {
    text: "What I learned",
    icon: ["M9 17.5v-1.8a6.5 6.5 0 1 1 6 0v1.8Z", "M9.5 20.5h5"],
  },
];

// The label a heading's text starts with, and the rest of the text, or
// null. Any capitals, so "the problem:" still counts.
export function splitLabel(text: string): { label: Label; rest: string } | null {
  for (const label of LABELS) {
    const prefix = `${label.text}:`;
    if (text.slice(0, prefix.length).toLowerCase() !== prefix.toLowerCase()) continue;
    const rest = text.slice(prefix.length).trimStart();
    if (rest) return { label, rest };
  }
  return null;
}

function iconElement(paths: string[]): Element {
  return {
    type: "element",
    tagName: "svg",
    properties: {
      className: ["section-icon"],
      viewBox: "0 0 24 24",
      width: 24,
      height: 24,
      ariaHidden: "true",
      focusable: "false",
    },
    children: paths.map((d) => ({ type: "element", tagName: "path", properties: { d }, children: [] })),
  };
}

export function rehypeSectionLabels() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "h2" || !parent || index === undefined) return;
      const first = node.children[0];
      if (!first || first.type !== "text") return;
      const split = splitLabel(first.value);
      if (!split) return;

      const heading: Element = {
        ...node,
        children: [{ ...first, value: split.rest }, ...node.children.slice(1)],
      };
      const eyebrow: Element = {
        type: "element",
        tagName: "p",
        properties: { className: ["eyebrow", "work"] },
        children: [iconElement(split.label.icon), { type: "text", value: split.label.text }],
      };
      // hgroup ties the label to its heading, so it reads as the
      // heading's label rather than a stray paragraph.
      const group: Element = {
        type: "element",
        tagName: "hgroup",
        properties: { className: ["section-head"] },
        children: [eyebrow, heading] as ElementContent[],
      };
      parent.children[index] = group;
      return SKIP;
    });
  };
}

import { describe, expect, it } from "vitest";
import { markdownToEditorHtml, markdownToHtml } from "@/lib/markdown";
import { splitLabel } from "@/lib/rehype-section-labels";

describe("case study section labels", () => {
  it("puts a known label above the heading, with its icon", () => {
    const html = markdownToHtml("## The problem: Know-how lives in people's heads");
    expect(html).toMatch(/^<hgroup class="section-head"><p class="eyebrow work"><svg[^>]*aria-hidden="true"/);
    expect(html).toContain("</svg>The problem</p><h2>Know-how lives in people's heads</h2></hgroup>");
  });

  it("keeps formatting later in the heading", () => {
    const html = markdownToHtml("## What I built: One *calm* hub");
    expect(html).toContain("<h2>One <em>calm</em> hub</h2>");
  });

  it("gives the rich editor the heading as written, so saving keeps it whole", () => {
    expect(markdownToEditorHtml("## The problem: Know-how")).toBe("<h2>The problem: Know-how</h2>");
  });

  it.each(["The problem", "What I built", "How it works", "Where it is now", "What I learned"])(
    "knows the %s label",
    (label) => {
      expect(splitLabel(`${label}: A heading`)?.label.text).toBe(label);
    },
  );

  it("matches the label in any capitals", () => {
    expect(splitLabel("where it is now: In pilot")?.label.text).toBe("Where it is now");
  });

  it.each(["## The problem", "## The problem:", "## Problems: many", "### The problem: Not an h2", "## Why: The problem: no"])(
    "leaves %s alone",
    (markdown) => {
      expect(markdownToHtml(markdown)).not.toContain("hgroup");
    },
  );
});

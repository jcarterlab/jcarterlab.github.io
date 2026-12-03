import { describe, expect, it } from "vitest";
import { splitFirstSection } from "@/lib/content/files";

// The home page shows "What I do" on a screen of its own, so the About
// body is cut just before its second heading.
describe("splitFirstSection", () => {
  it("cuts before the second heading", () => {
    const body = "## What I do\n\nI build things.\n\n## How I got into tech\n\nA story.";
    expect(splitFirstSection(body)).toEqual({
      first: "## What I do\n\nI build things.",
      rest: "## How I got into tech\n\nA story.",
    });
  });

  it("keeps everything together when there's only one section", () => {
    expect(splitFirstSection("## What I do\n\nI build things.")).toEqual({
      first: "## What I do\n\nI build things.",
      rest: "",
    });
  });

  it("ignores smaller headings inside the first section", () => {
    const body = "## What I do\n\n### Experience\n\nMore.\n\n## Next";
    expect(splitFirstSection(body).first).toBe("## What I do\n\n### Experience\n\nMore.");
  });
});

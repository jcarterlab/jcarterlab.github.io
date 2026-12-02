import { describe, expect, it } from "vitest";
import { markdownToHtml } from "@/lib/markdown";

describe("markdownToHtml", () => {
  it("keeps ordinary links and images", () => {
    const html = markdownToHtml("[site](https://example.com) [page](/blog/) ![a cat](/media/cat.jpg)");
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('href="/blog/"');
    expect(html).toContain('src="/media/cat.jpg"');
  });

  it.each(["javascript:alert(1)", "JaVa\tScript:alert(1)", "data:text/html,hi", "vbscript:x"])(
    "removes the address from %s but keeps the text",
    (address) => {
      const html = markdownToHtml(`[click me](${address})`);
      expect(html).toContain("click me");
      expect(html).not.toMatch(/href=/);
    },
  );

  it("drops raw HTML", () => {
    expect(markdownToHtml('<script>alert(1)</script>\n\nText')).not.toContain("<script");
  });
});

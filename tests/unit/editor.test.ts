import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parseEntry } from "@/lib/content/entries";
import {
  emptyForm,
  parseEntryFile,
  serializeEntryFile,
  slugify,
  validateForm,
  type EntryForm,
} from "@/lib/editor/entry-file";
import { editorSrcsToMarkdown, imageProblem, markdownToEditorSrcs, mediaFileName } from "@/lib/editor/media";
import { completeAddress, htmlToMarkdown, richModeProblem } from "@/lib/editor/rich-text";
import { decodeBase64Utf8 } from "@/lib/editor/github";

const encodeBase64Utf8 = (text: string) => Buffer.from(text, "utf8").toString("base64");

const form = (overrides: Partial<EntryForm> = {}): EntryForm => ({
  ...emptyForm(),
  title: "A post",
  date: "2026-12-02",
  summary: "A summary.",
  ...overrides,
});

describe("entry files", () => {
  it("writes a file the build accepts, with tags on one line", () => {
    const text = serializeEntryFile("blog", form({ tags: ["rag", "evals"], draft: false }), "Hello.");
    expect(text).toContain("tags: [rag, evals]");
    const entry = parseEntry("blog", "a-post.md", text);
    expect(entry).toMatchObject({ title: "A post", date: "2026-12-02", tags: ["rag", "evals"], draft: false, body: "Hello." });
  });

  it("leaves empty optional fields out", () => {
    const text = serializeEntryFile("work", form({ role: "Founder" }), "Body");
    expect(text).toContain("role: Founder");
    expect(text).not.toMatch(/client|outcome|figure|cover|updated/);
  });

  it("quotes a title with a colon so it stays one field", () => {
    const text = serializeEntryFile("blog", form({ title: "Cheaper than an analyst: news" }), "Body");
    expect(parseEntry("blog", "x.md", text).title).toBe("Cheaper than an analyst: news");
  });

  it("round-trips every existing content file without changing its fields", () => {
    for (const section of ["blog", "work"] as const) {
      const dir = path.join(process.cwd(), "content", section);
      for (const name of fs.readdirSync(dir)) {
        const original = fs.readFileSync(path.join(dir, name), "utf8");
        const { form: parsed, body } = parseEntryFile(original);
        const rewritten = serializeEntryFile(section, parsed, body);
        const { body: _a, readingMinutes: _b, ...before } = parseEntry(section, name, original);
        const { body: _c, readingMinutes: _d, ...after } = parseEntry(section, name, rewritten);
        expect(after, name).toEqual(before);
      }
    }
  });

  it("writes the About page with just its summary", () => {
    const text = serializeEntryFile("about", form({ summary: "Who I am." }), "## Hi");
    expect(text).toBe("---\nsummary: Who I am.\n---\n\n## Hi\n");
  });
});

describe("validateForm", () => {
  it("is happy with a complete post", () => {
    expect(validateForm("blog", form())).toEqual({});
  });

  it("names the empty fields", () => {
    expect(validateForm("blog", form({ title: "", summary: " " }))).toEqual({
      title: "Can't be empty",
      summary: "Can't be empty",
    });
  });

  it("wants a figure and its label together", () => {
    expect(validateForm("work", form({ figure: "80%" }))).toHaveProperty("figure");
  });

  it("wants a four-digit year", () => {
    expect(validateForm("work", form({ year: "26" }))).toHaveProperty("year");
  });
});

describe("slugify", () => {
  it.each([
    ['Do "expert" personas help?', "do-expert-personas-help"],
    ["Café résumé", "cafe-resume"],
    ["  LLMs: what's next  ", "llms-whats-next"],
  ])("%s → %s", (title, slug) => {
    expect(slugify(title)).toBe(slug);
  });
});

describe("images", () => {
  it("accepts ordinary web images and refuses SVG and huge files", () => {
    expect(imageProblem({ type: "image/png", size: 1000 })).toBeNull();
    expect(imageProblem({ type: "image/svg+xml", size: 1000 })).toMatch(/isn't an image/);
    expect(imageProblem({ type: "image/jpeg", size: 6 * 1024 * 1024 })).toMatch(/over 5 MB/);
  });

  it("names files after the post, never the original name", () => {
    expect(mediaFileName("newsmonitor", "image/jpeg", "abc123")).toBe("newsmonitor-abc123.jpg");
    expect(mediaFileName("", "image/png", "abc123")).toBe("image-abc123.png");
  });

  it("shows /media/ images from GitHub while editing and puts them back on save", () => {
    const markdown = "![A cat](/media/cat.jpg) and <img src=\"/media/dog.png\">";
    const editing = markdownToEditorSrcs(markdown);
    expect(editing).toContain("https://raw.githubusercontent.com/jcarterlab/jcarterlab.github.io/main/public/media/cat.jpg");
    expect(editorSrcsToMarkdown(editing)).toBe(markdown);
  });
});

describe("richModeProblem", () => {
  it("spots what the rich editor would lose", () => {
    expect(richModeProblem("Text.[^1]\n\n[^1]: A source.")).toMatch(/footnotes/);
    expect(richModeProblem("| a | b |\n| --- | --- |\n| 1 | 2 |")).toMatch(/table/);
    expect(richModeProblem("<div>hi</div>")).toMatch(/HTML/);
    expect(richModeProblem("## Plain\n\nJust **text** and [a link](https://x.com).")).toBeNull();
  });
});

describe("htmlToMarkdown", () => {
  it("turns the rich editor's HTML into tidy Markdown", () => {
    const html =
      "<h2>Heading</h2><p>Some <strong>bold</strong>, <em>italic</em> and <s>gone</s> text with " +
      '<a href="https://x.com">a link</a>.</p><ul><li><p>One</p></li><li><p>Two</p></li></ul>' +
      '<img src="/media/a.jpg" alt="A chart">';
    expect(htmlToMarkdown(html)).toBe(
      "## Heading\n\nSome **bold**, *italic* and ~~gone~~ text with [a link](https://x.com).\n\n- One\n- Two\n\n![A chart](/media/a.jpg)\n",
    );
  });
});

describe("completeAddress", () => {
  it.each([
    ["example.com", "https://example.com"],
    ["https://example.com/a", "https://example.com/a"],
    ["me@example.com", "mailto:me@example.com"],
    ["/blog/", "/blog/"],
    ["#section", "#section"],
  ])("%s → %s", (typed, address) => {
    expect(completeAddress(typed)).toBe(address);
  });
});

describe("base64", () => {
  it("round-trips text with accents and dashes", () => {
    const text = "Café – 80–90% “quoted”";
    expect(decodeBase64Utf8(encodeBase64Utf8(text))).toBe(text);
  });
});

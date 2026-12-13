import { describe, expect, it } from "vitest";
import {
  formatDate,
  parseEntry,
  readingMinutes,
  slugFromFileName,
  sortNewestFirst,
  tagCounts,
  tagSlug,
  visible,
  withTag,
} from "@/lib/content/entries";

const post = (frontmatter: string, body = "Hello there.") => `---\n${frontmatter}\n---\n\n${body}\n`;

describe("parseEntry", () => {
  it("reads a blog post and fills in defaults", () => {
    const entry = parseEntry("blog", "first-post.md", post(`title: First post\ndate: 2026-12-02\nsummary: A summary.`));
    expect(entry).toMatchObject({
      section: "blog",
      slug: "first-post",
      title: "First post",
      date: "2026-12-02",
      tags: [],
      draft: false,
      body: "Hello there.",
      readingMinutes: 1,
    });
  });

  it("accepts a quoted date as well as a bare one", () => {
    const entry = parseEntry("blog", "a.md", post(`title: A\ndate: "2026-01-05"\nsummary: S`));
    expect(entry.date).toBe("2026-01-05");
  });

  it("lower-cases tags so filters match however they were typed", () => {
    const entry = parseEntry("blog", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\ntags: [RAG, Evals]`));
    expect(entry.tags).toEqual(["rag", "evals"]);
  });

  it("needs nothing about a client for a case study", () => {
    const entry = parseEntry("work", "receptionwiz.md", post(`title: ReceptionWiz\ndate: 2026-11-01\nsummary: S\nrole: Founder`));
    expect(entry.client).toBeUndefined();
    expect(entry.role).toBe("Founder");
  });

  it("names the file and each missing field", () => {
    expect(() => parseEntry("blog", "broken.md", post(`title: Broken`))).toThrow(
      /content\/blog\/broken\.md[\s\S]*date: missing[\s\S]*summary: missing/,
    );
  });

  it("rejects a date that isn't a real day", () => {
    expect(() => parseEntry("blog", "a.md", post(`title: A\ndate: "2026-13-45"\nsummary: S`))).toThrow(/date: must be a date/);
  });

  it("rejects fields it doesn't know, which are usually typos", () => {
    expect(() => parseEntry("blog", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\ndraf: true`))).toThrow(/unknown field: draf/);
  });

  it("rejects case-study fields on a blog post", () => {
    expect(() => parseEntry("blog", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\nclient: Someone`))).toThrow(/unknown field: client/);
  });

  it("reads a case study's headline figure", () => {
    const entry = parseEntry("work", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\nfigure: 80–90%\nfigureLabel: lower LLM costs`));
    expect(entry.figure).toBe("80–90%");
    expect(entry.figureLabel).toBe("lower LLM costs");
  });

  it("needs a figure and its label together", () => {
    expect(() => parseEntry("work", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\nfigure: 80%`))).toThrow(/give both or neither/);
  });

  it("reads a blog post's cover", () => {
    const entry = parseEntry("blog", "a.md", post(`title: A
date: 2026-01-05
summary: S
cover: /media/a.jpg`));
    expect(entry.cover).toBe("/media/a.jpg");
  });

  it("only accepts covers from /media/", () => {
    expect(() => parseEntry("work", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\ncover: https://example.com/x.jpg`))).toThrow(/cover/);
  });

  it("reads a case study's page image, from /media/ only", () => {
    const entry = parseEntry("work", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\npageImage: /media/a-page.jpg`));
    expect(entry.pageImage).toBe("/media/a-page.jpg");
    expect(() => parseEntry("work", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\npageImage: https://example.com/x.jpg`))).toThrow(/pageImage/);
  });

  it("rejects a page image on a blog post", () => {
    expect(() => parseEntry("blog", "a.md", post(`title: A\ndate: 2026-01-05\nsummary: S\npageImage: /media/a.jpg`))).toThrow(/unknown field: pageImage/);
  });
});

describe("slugFromFileName", () => {
  it("uses the file name", () => {
    expect(slugFromFileName("llm-benchmarking.md")).toBe("llm-benchmarking");
  });

  it.each(["My Post.md", "my_post.md", "-post.md", "post-.md", "Post.md"])("rejects %s", (name) => {
    expect(() => slugFromFileName(name)).toThrow(/lower case words joined by hyphens/);
  });
});

describe("readingMinutes", () => {
  it("is never less than one minute", () => {
    expect(readingMinutes("")).toBe(1);
  });

  it("counts about 230 words a minute", () => {
    expect(readingMinutes("word ".repeat(1150))).toBe(5);
  });

  it("ignores code blocks and link addresses", () => {
    const code = "```\n" + "x ".repeat(5000) + "\n```";
    const link = `[two words](https://example.com/${"a/".repeat(500)})`;
    expect(readingMinutes(`${code}\n${link}`)).toBe(1);
  });
});

describe("sorting and filtering", () => {
  const entries = [
    { title: "B", date: "2026-01-01", draft: false, tags: ["rag"] },
    { title: "C", date: "2026-03-01", draft: true, tags: ["evals"] },
    { title: "A", date: "2026-01-01", draft: false, tags: ["rag", "evals"] },
  ];

  it("puts the newest first and breaks ties by title", () => {
    expect(sortNewestFirst(entries).map((e) => e.title)).toEqual(["C", "A", "B"]);
  });

  it("hides drafts from the published site", () => {
    expect(visible(entries, false).map((e) => e.title)).toEqual(["B", "A"]);
    expect(visible(entries, true)).toHaveLength(3);
  });

  it("filters by tag, whatever its case", () => {
    expect(withTag(entries, "RAG").map((e) => e.title)).toEqual(["B", "A"]);
  });

  it("counts tags, most used first", () => {
    expect(tagCounts(entries)).toEqual([
      { tag: "evals", count: 2 },
      { tag: "rag", count: 2 },
    ]);
  });
});

describe("tagSlug and formatDate", () => {
  it("makes a tag safe for an address", () => {
    expect(tagSlug("Machine learning / AI")).toBe("machine-learning-ai");
  });

  it("writes dates the British way", () => {
    expect(formatDate("2026-12-02")).toBe("2 December 2026");
  });
});

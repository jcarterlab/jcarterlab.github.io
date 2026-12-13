import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parseTravel } from "@/lib/content/entries";
import { jpegSize } from "@/lib/content/image-size";
import { getTravel, mediaSize, thumbFor } from "@/lib/content/files";

const file = (frontmatter: string, body = "A story.") => `---\n${frontmatter}\n---\n\n${body}\n`;

describe("parseTravel", () => {
  it("reads the heading, photos and story", () => {
    const travel = parseTravel(file("title: Away\nphotos:\n  - src: /media/travel/a.jpg\n    caption: Somewhere"));
    expect(travel).toEqual({ title: "Away", photos: [{ src: "/media/travel/a.jpg", caption: "Somewhere" }], body: "A story." });
  });

  it("needs a caption on every photo, as it's also the alt text", () => {
    expect(() => parseTravel(file("title: Away\nphotos:\n  - src: /media/travel/a.jpg\n    caption: ''"))).toThrow(
      /content\/travel\.md[\s\S]*photos\.0\.caption/,
    );
  });

  it("only takes photos from /media/", () => {
    expect(() => parseTravel(file("title: Away\nphotos:\n  - src: https://x.com/a.jpg\n    caption: A"))).toThrow(/media/);
  });
});

describe("jpegSize", () => {
  it("reads the size of every travel photo", () => {
    const dir = path.join(process.cwd(), "public/media/travel");
    for (const name of fs.readdirSync(dir).filter((entry) => entry.endsWith(".jpg"))) {
      const size = jpegSize(fs.readFileSync(path.join(dir, name)));
      expect(size, name).toBeDefined();
      expect(Math.max(size!.width, size!.height), name).toBeLessThanOrEqual(1600);
    }
  });

  it("gives up on files that aren't JPEGs", () => {
    expect(jpegSize(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBeUndefined();
  });
});

describe("the real travel file", () => {
  it("lists photos that all exist, each with a size", () => {
    const travel = getTravel();
    expect(travel?.photos.length).toBeGreaterThan(0);
    for (const photo of travel!.photos) expect(photo.width, photo.src).toBeGreaterThan(0);
  });
});

describe("travel thumbnails", () => {
  it("live in a thumbs folder beside the photo", () => {
    expect(thumbFor("/media/travel/a.jpg")).toBe("/media/travel/thumbs/a.jpg");
  });

  it("exist for every photo, so the mosaic never loads the full ones", () => {
    const travel = getTravel();
    for (const photo of travel!.photos) expect(photo.thumb, photo.src).toBe(thumbFor(photo.src));
  });
});

describe("mediaSize", () => {
  it("reads a page image's size from public/", () => {
    expect(mediaSize("/media/receptionwiz-page.jpg")).toEqual({ width: 1782, height: 1021 });
  });

  it("gives up quietly on a missing file", () => {
    expect(mediaSize("/media/no-such-image.jpg")).toBeUndefined();
  });
});

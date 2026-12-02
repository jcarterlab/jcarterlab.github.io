import { describe, expect, it } from "vitest";
import { entryMetadata } from "@/lib/content/metadata";
import { getPosts } from "@/lib/content/files";
import { alternatesFor } from "@/lib/site";

// The footer has no RSS link, so the <link rel="alternate"> tag is the
// only way feed readers find the feed. Next drops the layout's tag on
// any page that sets its own canonical address, so each page names it.
describe("the feed tag", () => {
  it("comes with every canonical address", () => {
    expect(alternatesFor("/blog/")).toEqual({
      canonical: "/blog/",
      types: { "application/rss+xml": "/feed.xml" },
    });
  });

  it("is on every post's page", () => {
    const post = getPosts()[0];
    expect(entryMetadata(post).alternates?.types).toEqual({ "application/rss+xml": "/feed.xml" });
  });
});

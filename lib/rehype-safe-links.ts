import { visit } from "unist-util-visit";
import type { Root, Element } from "hast";

// remark-rehype already drops raw HTML, but it keeps a link's address
// exactly as written, so "[click](javascript:…)" would become a link
// that runs a script. Content is written by me, but it's also typed into
// a browser editor holding a token that can write to the repository, so
// it's worth closing. This removes the address from any link or image
// that isn't an ordinary one, leaving its text.

// Where a link may go: another page here (no scheme), a website, an
// email address or a phone number.
const LINK_SCHEMES = new Set(["http", "https", "mailto", "tel"]);
// Images only ever load from here or a website.
const IMAGE_SCHEMES = new Set(["http", "https"]);

// The address's scheme ("https", "javascript"…), or null if it has none.
// Read as a browser does: spaces, tabs and new lines don't count, nor do
// capitals ("JaVa\tScript:" is javascript).
export function schemeOf(address: string): string | null {
  const squashed = address.replace(/[\x00-\x20\x7f]/g, "");
  const match = /^([a-z][a-z0-9+.-]*):/i.exec(squashed);
  return match ? match[1].toLowerCase() : null;
}

function isSafe(address: unknown, allowed: Set<string>) {
  if (typeof address !== "string") return false;
  const scheme = schemeOf(address);
  return scheme === null || allowed.has(scheme);
}

export function rehypeSafeLinks() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      const properties = node.properties;
      if (!properties) return;
      if ("href" in properties && !isSafe(properties.href, LINK_SCHEMES)) delete properties.href;
      if ("src" in properties && !isSafe(properties.src, IMAGE_SCHEMES)) delete properties.src;
    });
  };
}

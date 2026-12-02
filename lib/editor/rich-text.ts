import TurndownService from "turndown";
import { schemeOf } from "@/lib/rehype-safe-links";

// Tiptap edits HTML; the files are Markdown. Markdown → HTML for opening
// uses the site's own pipeline (lib/markdown.ts); this turns the edited
// HTML back into Markdown for saving.
const turndown = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
  emDelimiter: "*",
});

// <s>text</s> → ~~text~~, which remark-gfm turns back into <del>.
turndown.addRule("strikethrough", {
  filter: (node) => ["S", "DEL", "STRIKE"].includes(node.nodeName),
  replacement: (content) => `~~${content}~~`,
});

// Tiptap wraps list items' text in <p>, which would otherwise come out
// as "loose" lists with blank lines between every item.
turndown.addRule("tightListParagraph", {
  filter: (node) => node.nodeName === "P" && node.parentNode?.nodeName === "LI",
  replacement: (content) => content,
});

// What people type into a link box, made into a working address:
// "example.com" → https://example.com, "me@example.com" → mailto:…
// Pages on this site ("/blog/") and full addresses stay as typed.
export function completeAddress(typed: string): string {
  if (schemeOf(typed) || /^[/#]/.test(typed)) return typed;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(typed)) return `mailto:${typed}`;
  return `https://${typed}`;
}

// "- One" rather than turndown's "-   One", as I'd write it by hand
// (nested lines are indented to line up under the text).
turndown.addRule("listItem", {
  filter: "li",
  replacement: (content, node, options) => {
    const parent = node.parentNode as HTMLElement | null;
    let prefix = `${options.bulletListMarker} `;
    if (parent?.nodeName === "OL") {
      const start = Number(parent.getAttribute("start") ?? 1);
      prefix = `${start + Array.prototype.indexOf.call(parent.children, node)}. `;
    }
    const text = content
      .replace(/^\n+/, "")
      .replace(/\n+$/, "\n")
      .replace(/\n/gm, `\n${" ".repeat(prefix.length)}`);
    return prefix + text + (node.nextSibling && !/\n$/.test(text) ? "\n" : "");
  },
});

export function htmlToMarkdown(html: string): string {
  return turndown.turndown(html).trim() + "\n";
}

// Markdown the rich editor can't hold without losing something. Such a
// file opens in Markdown mode, with a note saying why, rather than
// being quietly flattened on save.
export function richModeProblem(markdown: string): string | null {
  if (/\[\^[^\]]+\]/.test(markdown)) return "it has footnotes";
  if (/^\s*\|.*\|\s*$/m.test(markdown) && /^\s*\|?\s*:?-{3,}/m.test(markdown)) return "it has a table";
  if (/^\s*<[a-z!]/im.test(markdown)) return "it has HTML in it";
  return null;
}

import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { rehypeSafeLinks } from "./rehype-safe-links";
import { rehypeSectionLabels } from "./rehype-section-labels";

// The one Markdown-to-HTML pipeline. The public pages and the editor
// both use it, so what I see while writing is what gets published. Raw
// HTML in the Markdown is dropped (remark-rehype's default), and odd
// link addresses are removed (rehype-safe-links).
const base = unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeSafeLinks);

// The public pages also put a case study step's label above its
// heading ("## The problem: …", rehype-section-labels).
const processor = base().use(rehypeSectionLabels).use(rehypeStringify);

// The rich editor gets the heading as written instead: given the label
// as a paragraph, it would save it back as one, splitting the heading.
const editorProcessor = base().use(rehypeStringify);

export function markdownToHtml(markdown: string): string {
  return String(processor.processSync(markdown));
}

export function markdownToEditorHtml(markdown: string): string {
  return String(editorProcessor.processSync(markdown));
}

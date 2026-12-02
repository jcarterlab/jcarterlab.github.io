import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { rehypeSafeLinks } from "./rehype-safe-links";

// The one Markdown-to-HTML pipeline. The public pages and the editor's
// preview both use it, so what I see while writing is what gets
// published. Raw HTML in the Markdown is dropped (remark-rehype's
// default), and odd link addresses are removed (rehype-safe-links).
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeSafeLinks)
  .use(rehypeStringify);

export function markdownToHtml(markdown: string): string {
  return String(processor.processSync(markdown));
}

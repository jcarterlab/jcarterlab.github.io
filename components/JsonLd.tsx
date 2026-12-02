// Structured data for search engines and AI search: who I am, and what
// each article is. "<" is escaped so text in a title can never close
// the script tag early.
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

import { notFound } from "next/navigation";
import BlogIndex from "@/components/BlogIndex";
import { tagCounts, tagSlug } from "@/lib/content/entries";
import { getPosts } from "@/lib/content/files";
import { alternatesFor } from "@/lib/site";

type Props = { params: { tag: string } };

export const dynamicParams = false;

// The tag behind an address slug ("machine-learning" → "machine learning").
function tagFor(slug: string) {
  return tagCounts(getPosts()).find(({ tag }) => tagSlug(tag) === slug)?.tag;
}

export function generateStaticParams() {
  return tagCounts(getPosts()).map(({ tag }) => ({ tag: tagSlug(tag) }));
}

export function generateMetadata({ params }: Props) {
  const tag = tagFor(params.tag);
  return {
    title: `Posts tagged “${tag ?? params.tag}”`,
    alternates: alternatesFor(`/blog/tag/${params.tag}/`),
  };
}

export default function TagPage({ params }: Props) {
  const tag = tagFor(params.tag);
  if (!tag) notFound();
  return <BlogIndex posts={getPosts()} activeTag={tag} />;
}

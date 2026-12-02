import { notFound } from "next/navigation";
import ArticlePage from "@/components/ArticlePage";
import { getPost, getPosts } from "@/lib/content/files";
import { entryMetadata } from "@/lib/content/metadata";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: Props) {
  const post = getPost(params.slug);
  return post ? entryMetadata(post) : {};
}

export default function PostPage({ params }: Props) {
  const post = getPost(params.slug);
  if (!post) notFound();
  return <ArticlePage entry={post} />;
}

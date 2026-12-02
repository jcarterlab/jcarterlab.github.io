import BlogIndex from "@/components/BlogIndex";
import { getPosts } from "@/lib/content/files";

export const metadata = {
  title: "Blog",
  description: "Short pieces by Jack P. Carter: thoughts, research notes and small experiments with AI.",
  alternates: { canonical: "/blog/" },
};

export default function BlogPage() {
  return <BlogIndex posts={getPosts()} />;
}

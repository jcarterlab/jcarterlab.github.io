import type { MetadataRoute } from "next";
import { tagCounts, tagSlug } from "@/lib/content/entries";
import { getCaseStudies, getPosts } from "@/lib/content/files";
import { absoluteUrl } from "@/lib/site";

// Every public page. Drafts never reach here (getPosts and
// getCaseStudies leave them out of production builds), and /admin is
// deliberately missing.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const studies = getCaseStudies();
  const latest = [...posts, ...studies].map((entry) => entry.updated ?? entry.date).sort().pop();

  return [
    { url: absoluteUrl("/"), lastModified: latest },
    { url: absoluteUrl("/work/"), lastModified: studies[0]?.date },
    { url: absoluteUrl("/blog/"), lastModified: posts[0]?.date },
    ...studies.map((study) => ({ url: absoluteUrl(`/work/${study.slug}/`), lastModified: study.updated ?? study.date })),
    ...posts.map((post) => ({ url: absoluteUrl(`/blog/${post.slug}/`), lastModified: post.updated ?? post.date })),
    ...tagCounts(posts).map(({ tag }) => ({ url: absoluteUrl(`/blog/tag/${tagSlug(tag)}/`) })),
  ];
}

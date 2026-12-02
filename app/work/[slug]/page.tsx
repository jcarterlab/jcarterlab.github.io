import { notFound } from "next/navigation";
import ArticlePage from "@/components/ArticlePage";
import { getCaseStudies, getCaseStudy } from "@/lib/content/files";
import { entryMetadata } from "@/lib/content/metadata";

type Props = { params: { slug: string } };

// Only the case studies that exist become pages; any other address is
// a 404 rather than an attempt to render on request (there's no server).
export const dynamicParams = false;

export function generateStaticParams() {
  return getCaseStudies().map((study) => ({ slug: study.slug }));
}

export function generateMetadata({ params }: Props) {
  const study = getCaseStudy(params.slug);
  return study ? entryMetadata(study) : {};
}

export default function CaseStudyPage({ params }: Props) {
  const study = getCaseStudy(params.slug);
  if (!study) notFound();
  return <ArticlePage entry={study} />;
}

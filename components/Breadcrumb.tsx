import Link from "next/link";
import SectionIcon from "./SectionIcon";

// "Blog › Post title" above an article: small and grey, the current
// page in cream.
export default function Breadcrumb({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="breadcrumb">
        {trail.map((crumb, index) => (
          <li key={crumb.label} style={{ display: "contents" }}>
            {index > 0 && <SectionIcon name="chevron" />}
            {crumb.href ? (
              <Link href={crumb.href}>{crumb.label}</Link>
            ) : (
              <span aria-current="page">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

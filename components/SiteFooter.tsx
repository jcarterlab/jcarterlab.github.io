import { SITE } from "@/lib/site";

export default function SiteFooter() {
  // Worked out at build time. The site is rebuilt on every save, so it
  // rolls over with the first post of the new year.
  const year = new Date().getFullYear();

  return (
    <footer className="site">
      <div className="wrap">
        <span>
          © {year} {SITE.name}
        </span>
        <ul>
          <li><a href={`mailto:${SITE.email}`}>Email</a></li>
          <li><a href={SITE.github} rel="me">GitHub</a></li>
          <li><a href={SITE.linkedin} rel="me">LinkedIn</a></li>
          <li><a href="/feed.xml">RSS</a></li>
        </ul>
      </div>
    </footer>
  );
}

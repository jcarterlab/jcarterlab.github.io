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
          {/* The same order as the home page's contact cards. */}
          <li><a href={SITE.linkedin} rel="me">LinkedIn</a></li>
          <li><a href={SITE.github} rel="me">GitHub</a></li>
          {/* No RSS link: few visitors use feed readers, and the ones who
              do find /feed.xml from the <link> tag in every page's head. */}
        </ul>
      </div>
    </footer>
  );
}

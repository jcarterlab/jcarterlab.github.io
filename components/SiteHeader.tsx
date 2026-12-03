"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoMark from "@/components/LogoMark";
import { SITE } from "@/lib/site";

const LINKS = [
  { href: "/", label: "About" },
  { href: "/work/", label: "Case studies" },
  { href: "/blog/", label: "Blog" },
];

// A section counts as current on its index and on every page inside it
// (a post marks Blog), but About only on the home page itself, or it
// would match every address.
function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href.replace(/\/$/, ""));
}

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";

  return (
    <header className="site">
      <div className="wrap bar">
        <Link href="/" className="wordmark">
          <LogoMark className="logo-mark" />
          {SITE.name}
        </Link>
        <nav className="site-nav" aria-label="Main">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

import { PHASE_PRODUCTION_BUILD } from "next/constants.js";

// A plain static site for GitHub Pages: every page, case study and post
// becomes an HTML file in out/ at build time, so there's no server.
//
// The repository is jcarterlab.github.io (a user site), so it's served
// from the domain's root and needs no basePath. If it ever moves to a
// project repository (served from /<repo>), set basePath here and
// nowhere else.
/** @type {(phase: string) => import('next').NextConfig} */
export default function nextConfig(phase) {
  return {
    // Only when building. Next 14's dev server, with "export" on,
    // answers every reload of an article after the first with a 500
    // ("missing generateStaticParams"), though the pages are fine.
    output: phase === PHASE_PRODUCTION_BUILD ? "export" : undefined,
    // Pages has no image server to resize images on request.
    images: { unoptimized: true },
    // /blog/post/ becomes blog/post/index.html, which Pages serves at
    // both /blog/post and /blog/post/; without it, /blog/post would 404.
    trailingSlash: true,
  };
}

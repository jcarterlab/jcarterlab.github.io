// Facts about the site and me, kept in one place so the header, footer,
// meta tags, RSS feed and structured data never disagree.
export const SITE = {
  name: "Jack P. Carter",
  // The headline title. Kept broad on purpose: AI is the specialism
  // (the tagline), but clients looking for general development work
  // should still see someone they can hire.
  title: "Developer",
  tagline: "AI tools, web apps & data pipelines for any business.",
  // The line under the tagline in the hero.
  intro: "I build software that takes repetitive work off your hands.",
  // The small note under the hero's buttons, with a briefcase icon: what I'm
  // doing now. Leave empty ("") to hide it.
  status: "Open to freelance work",
  description:
    "Jack P. Carter is a freelance developer who builds AI tools, web apps and data pipelines for businesses of all sizes.",
  url: "https://jcarterlab.github.io",
  email: "jackpcarter.dev@gmail.com",
  github: "https://github.com/jcarterlab",
  linkedin: "https://www.linkedin.com/in/jack-p-carter-74b608148/",
  locale: "en_GB",
  // The picture shown when a link to the site is shared (LinkedIn,
  // WhatsApp, Slack): my photo, title and tagline, 1200 × 630. Redraw it
  // if the tagline changes.
  ogImage: {
    url: "/media/og-image.png",
    width: 1200,
    height: 630,
    alt: "Jack P. Carter, developer: AI tools, web apps & data pipelines for any business.",
  },
};

// The repository the editor at /admin saves to. Every save is a commit
// to this branch, which redeploys the site.
export const REPO = {
  owner: "jcarterlab",
  name: "jcarterlab.github.io",
  branch: "main",
};

// Turns a path on this site into a full address, for canonical links,
// Open Graph tags, the sitemap and the feed, which all need one.
export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).toString();
}

// A page's canonical address plus the tag that points feed readers at
// the blog's RSS feed. Next replaces the layout's `alternates` with a
// page's own rather than merging them, so every page that sets a
// canonical address has to name the feed again or lose the tag.
export function alternatesFor(path: string) {
  return { canonical: path, types: { "application/rss+xml": "/feed.xml" } };
}

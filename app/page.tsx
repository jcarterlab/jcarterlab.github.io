import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SectionIcon from "@/components/SectionIcon";
import BrandMark from "@/components/BrandMark";
import CopyEmail from "@/components/CopyEmail";
import TechLogos from "@/components/TechLogos";
import TravelGallery from "@/components/TravelGallery";
import { getAbout, getTravel, splitFirstSection } from "@/lib/content/files";
import { markdownToHtml } from "@/lib/markdown";
import { SITE, alternatesFor } from "@/lib/site";

export const metadata = {
  alternates: alternatesFor("/"),
};

// About is the home page: who I am, what I do and how to get in touch.
// The hero is text on the left and my photo on the right, with a note of
// what I'm doing now. Case studies and posts live on their own pages.
export default function HomePage() {
  const about = splitFirstSection(getAbout().body);
  const travel = getTravel();

  return (
    <div className="wrap">
      <JsonLd
        data={{
          "@type": "Person",
          name: SITE.name,
          jobTitle: SITE.title,
          description: SITE.description,
          url: SITE.url,
          email: `mailto:${SITE.email}`,
          sameAs: [SITE.github, SITE.linkedin],
        }}
      />

      {/* What I do as the main heading, my photo beside it. My name is
          already the wordmark in the header, so it isn't repeated here. */}
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow about">
            <SectionIcon name="about" />
            {SITE.title}
          </p>
          <h1>{SITE.tagline}</h1>
          <p className="lead">{SITE.intro}</p>
          <div className="hero-actions">
            {/* Down to the contact section rather than a mailto link,
                which does nothing for people without a mail app; there
                the address can be copied or opened. */}
            <a className="button primary" href="#contact">
              Get in touch
            </a>
            <Link className="button quiet" href="/work/">
              See my work
            </Link>
          </div>
          {SITE.status && (
            <p className="hero-status">
              <SectionIcon name="available" className="status-icon" />
              {SITE.status}
            </p>
          )}
        </div>
        <img className="hero-photo" src="/media/profile.jpg" alt="Jack P. Carter" width="400" height="400" />
      </section>

      {/* "What I do" gets a screen of its own, like the hero; the rest
          of the About text (how I got into tech, how to get in touch)
          follows below. The technologies are logos, so they're a
          component rather than part of about.md. */}
      <section className="home-section prose about-first reveal">
        <p className="eyebrow about">
          <SectionIcon name="experience" />
          Experience
        </p>
        <div dangerouslySetInnerHTML={{ __html: markdownToHtml(about.first) }} />
        <TechLogos />
      </section>
      {about.rest && (
        <section className="home-section prose reveal" dangerouslySetInnerHTML={{ __html: markdownToHtml(about.rest) }} />
      )}

      {/* Last on purpose: background about me, not the main thing. */}
      {travel && (
        <section className="home-section travel reveal" aria-labelledby="travel-title">
          <div className="travel-story">
            <p className="eyebrow about">
              <SectionIcon name="background" />
              Background
            </p>
            <h2 id="travel-title">{travel.title}</h2>
            <div className="travel-text" dangerouslySetInnerHTML={{ __html: markdownToHtml(travel.body) }} />
          </div>
          <TravelGallery photos={travel.photos} />
        </section>
      )}

      {/* The page ends with a way to get in touch: whoever reads this far
          is the most likely to. My email comes first, shown
          in full with a button that copies it (a mailto link does
          nothing on a computer without a mail app). Equal cards, each
          with a thick top edge in its own colour (green, LinkedIn's
          blue, GitHub's black, then brick for the site's own pages):
          the colour the rest of the page has from its photos and logos,
          where pale cards looked flat. */}
      <section id="contact" className="home-section contact reveal" aria-labelledby="contact-title">
        <p className="eyebrow about">
          <SectionIcon name="mail" />
          Contact
        </p>
        <h2 id="contact-title">Let&apos;s Talk</h2>
        {/* Names both rows: the top one to get in touch, the bottom
            one (Case studies, Blog) for whoever wants to see more first,
            so the bottom cards don't read as more ways to contact me. */}
        <p className="contact-text">Tell me what you&apos;re working on, or see what I&apos;ve done first.</p>
        <div className="contact-links">
          <div className="contact-card contact-email">
            {/* On a green tile, so it's as solid as LinkedIn's
                square and GitHub's mark beside it, and unlike the thin
                envelope on the label above. Not Gmail's logo: the card
                means "email me", not "a Gmail account". */}
            <span className="contact-icon contact-tile">
              <SectionIcon name="mail" />
            </span>
            <div className="contact-card-text">
              <span className="contact-name">Email</span>
              <a className="contact-note contact-address" href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
            </div>
            <CopyEmail email={SITE.email} />
          </div>
          {/* LinkedIn before GitHub: most visitors here are clients, who
              check experience and get in touch there; GitHub is
              supporting evidence. */}
          <a className="contact-card contact-linkedin" href={SITE.linkedin} rel="me">
            <BrandMark name="linkedin" className="contact-icon" />
            <span className="contact-card-text">
              <span className="contact-name">LinkedIn</span>
              <span className="contact-note">{SITE.name}</span>
            </span>
            <SectionIcon name="external" className="contact-arrow" />
          </a>
          <a className="contact-card contact-github" href={SITE.github} rel="me">
            <BrandMark name="github" className="contact-icon" />
            <span className="contact-card-text">
              <span className="contact-name">GitHub</span>
              <span className="contact-note">{SITE.github.replace("https://github.com/", "")}</span>
            </span>
            <SectionIcon name="external" className="contact-arrow" />
          </a>
          {/* A second, centred row: for whoever wants to see more before
              getting in touch. On brick tiles, the site's colour, with an arrow
              that points along rather than out, as they stay on the site. */}
          <Link className="contact-card contact-more" href="/work/">
            <span className="contact-icon contact-tile">
              <SectionIcon name="work" />
            </span>
            <span className="contact-card-text">
              <span className="contact-name">Case studies</span>
              <span className="contact-note">Deep dives into real projects</span>
            </span>
            <SectionIcon name="arrow" className="contact-arrow" />
          </Link>
          <Link className="contact-card contact-more" href="/blog/">
            <span className="contact-icon contact-tile">
              <SectionIcon name="blog" />
            </span>
            <span className="contact-card-text">
              <span className="contact-name">Blog</span>
              <span className="contact-note">Short notes on AI and software</span>
            </span>
            <SectionIcon name="arrow" className="contact-arrow" />
          </Link>
        </div>
      </section>
    </div>
  );
}

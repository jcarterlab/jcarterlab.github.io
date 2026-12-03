import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SectionIcon from "@/components/SectionIcon";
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
            <a className="button primary" href={`mailto:${SITE.email}`}>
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
        <img className="hero-photo" src="/media/profile.png" alt="Jack P. Carter" width="400" height="400" />
      </section>

      {/* "What I do" gets a screen of its own, like the hero; the rest
          of the About text (how I got into tech, how to get in touch)
          follows below. The technologies are logos, so they're a
          component rather than part of about.md. */}
      <section className="home-section prose about-first reveal">
        <p className="eyebrow about">Experience</p>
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
            <p className="eyebrow about">Background</p>
            <h2 id="travel-title">{travel.title}</h2>
            <div className="travel-text" dangerouslySetInnerHTML={{ __html: markdownToHtml(travel.body) }} />
          </div>
          <TravelGallery photos={travel.photos} />
        </section>
      )}
    </div>
  );
}

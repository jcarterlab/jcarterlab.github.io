import Link from "next/link";
import EntryCard from "@/components/EntryCard";
import JsonLd from "@/components/JsonLd";
import SectionIcon from "@/components/SectionIcon";
import TravelGallery from "@/components/TravelGallery";
import { getAbout, getCaseStudies, getPosts, getTravel } from "@/lib/content/files";
import { markdownToHtml } from "@/lib/markdown";
import { SITE, alternatesFor } from "@/lib/site";

export const metadata = {
  alternates: alternatesFor("/"),
};

const LATEST = 3;

// About is the home page: who I am, what I do, how to get in touch, and
// then the latest case studies and posts. The hero is text on the left
// and my photo on the right, with a note of what I'm doing now.
export default function HomePage() {
  const about = getAbout();
  const studies = getCaseStudies().slice(0, LATEST);
  const posts = getPosts().slice(0, LATEST);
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

      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow about">
            <SectionIcon name="about" />
            {SITE.title}
          </p>
          <h1>{SITE.name}</h1>
          <p className="lead">{SITE.tagline}</p>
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
              <span className="status-dot" aria-hidden="true" />
              {SITE.status}
            </p>
          )}
        </div>
        <img className="hero-photo" src="/media/profile.png" alt="Jack P. Carter" width="320" height="320" />
      </section>

      <section className="home-section prose reveal" dangerouslySetInnerHTML={{ __html: markdownToHtml(about.body) }} />

      <section className="home-section" aria-labelledby="latest-work">
        <div className="section-top">
          <div>
            <p className="eyebrow work">
              <SectionIcon name="work" />
              Case studies
            </p>
            <h2 id="latest-work">Recent work</h2>
          </div>
          <Link href="/work/">All case studies</Link>
        </div>
        {studies.length > 0 ? (
          <ul className="entry-list">
            {studies.map((study) => (
              <li key={study.slug}>
                <EntryCard entry={study} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Case studies will appear here once one is published.</p>
        )}
      </section>

      <section className="home-section" aria-labelledby="latest-posts">
        <div className="section-top">
          <div>
            <p className="eyebrow blog">
              <SectionIcon name="blog" />
              Blog
            </p>
            <h2 id="latest-posts">Latest posts</h2>
          </div>
          <Link href="/blog/">All posts</Link>
        </div>
        {posts.length > 0 ? (
          <ul className="entry-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <EntryCard entry={post} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Posts will appear here once one is published.</p>
        )}
      </section>

      {/* Last on purpose: background about me, not the main thing. */}
      {travel && (
        <section className="home-section travel reveal" aria-labelledby="travel-title">
          <div className="travel-story">
            <p className="eyebrow about">Before tech</p>
            <h2 id="travel-title">{travel.title}</h2>
            <div className="travel-text" dangerouslySetInnerHTML={{ __html: markdownToHtml(travel.body) }} />
          </div>
          <TravelGallery photos={travel.photos} />
        </section>
      )}
    </div>
  );
}

# Website instructions

Instructions for building my personal website: a freelancer's site with
three sections (About, Case studies, Blog), written in Markdown, built
with React into a static site and hosted on GitHub Pages. There is no
backend: the content is Markdown files in the repository, edited through
a protected editor on the site itself, and every save is a commit that
redeploys the site.

The style, conventions and way of working below are taken from my
existing project (ReceptionWiz). Match them unless this file says
otherwise.

### Decided so far (2026-12-02)

- **Positioning:** the title is "Developer", with AI as the specialism
  in the tagline (`lib/site.ts`). I'm freelancing and want to stay open
  to general development work.
- **Case studies don't need a client.** The first is ReceptionWiz, my
  own business, so `client`, `role`, `year`, `outcome` and `cover` are
  all optional (`lib/content/schema.ts`).
- **A case study's card label** is `client · year` ("My own business ·
  2026"). Keep `client` to one of three wordings (agreed 2026-12-09):
  "My own business" (ReceptionWiz), "Personal project" (built out of
  interest), or the client's name ("Acme Hotels"; for work through
  Mosaique Creative, "For Acme, via Mosaique Creative"). Free text,
  not a filter: make it a fixed list only if filtering is wanted later.
- **Editor:** Tiptap, saved as Markdown with `turndown`, plus a
  Markdown mode. Files the rich editor would damage (footnotes, tables,
  raw HTML) open in Markdown mode only (`richModeProblem`).
- **Saving** uses Git's data API (`lib/editor/github.ts`), so a post and
  its new images are one commit. Images are held in the browser until
  Save; existing `/media/` images are shown from raw.githubusercontent
  while editing. Deploy status is read from the public Actions API
  without the token (it only has Contents permission).
- **Domain:** `jcarterlab.github.io` for now; a custom domain may come
  later.
- **Light only: "Brick and clay"** (chosen 2026-12-02 over several
  dark and light rounds): warm paper, near-black ink, one brick red,
  Fraunces headings. Different on purpose from ReceptionWiz's navy and
  blue. The header is solid, the same colour as the page.
- **Home hero:** option A, headline first: on the left the "Developer"
  eyebrow, the tagline as the `h1` (my name is already the wordmark, so
  it isn't repeated), `SITE.intro` as the lead, the buttons and a
  status note with a green briefcase-and-tick icon (`SITE.status`: "Open to freelance work"); a
  round photo (365px at laptop width and never larger; on very wide
  screens the hero keeps its laptop width, centred) pulled in on the
  right, centred on the heading-to-buttons block rather than the whole
  text column (the light status line below would make it look low). On laptops and desktops the hero fills the first screen
  (capped at 1100px tall), its content centred on the whole window;
  phones and narrow tablets keep their natural height,
  with the photo above and everything centred. (Letting the next heading peek in
  below was tried and not wanted.) (Centred, option C, was tried and looked
  empty on wide screens.)
- **Card:** option 2: cover image beside the text, filling the card's
  left side (stacked on phones), with the case study's `figure` large in
  the brick accent. Posts use the same card, with an optional cover
  (since 2026-12-08; on the card only, not at the top of the post).
- **Logo:** a `>_` command-line prompt in paper on a brick rounded
  square (the "Get in touch" colours), beside my name in the header
  (`components/LogoMark.tsx`) and as the favicon (`app/icon.svg`, plus
  `app/apple-icon.png` at 180px for iPhones).
- The old static site is kept on branch `2026-12-02-pre-markdown`.

---

## 1. What the site is

- **About** (the home page, `/`): who I am as a freelancer, what I do,
  how to work with me, and a way to get in touch. Short, confident,
  scannable. After the hero, "What I do" (the first section of
  `about.md`, labelled "Experience") fills a screen of its own on
  laptops and desktops; then "My journey" (`travel.md`,
  labelled "Background"), also one screen: the story and the
  photo mosaic side by side, the story a little wider (1.1254fr / 0.8746fr;
  on windows 760px tall or less 1.25fr / 0.75fr with half the
  space above and below, so the section fits a ~720px-tall window), the left
  column of photos (top of its first photo to bottom of its last)
  centred on the heading and text (capitals to last baseline), not the
  whole mosaic or the label, which made the photos look high; the
  footer's line comes exactly one screen after its divider,
  scrolling together (not sticky). The page scrolls freely: moving it
  section by section (CSS scroll snap, then a scripted glide with
  small scrolls allowed, 2026-12-05/06) was tried and removed, as it
  never felt as responsive as the reader's own scrolling. All
  body text is 24px ink at laptop width; soft grey only for the hero's
  one-line lead. A faint
  divider above each section after the hero. "Work with me" and "How
  I got into tech" were removed from `about.md` on 2026-12-03 (the
  latter folded into the travel story). "What I do"
  ends with the technologies as logos in their brands' own colours with
  their names (`components/TechLogos.tsx`, no heading, five then three on centred lines (wrapping freely on phones), Google Cloud named "GCP"; Simple Icons, plus the
  official multi-colour Python and Google Cloud logos), never
  recoloured or redrawn. No client logos: the clients are named in
  text only, as work done through Mosaique Creative. No lists of
  recent case studies or posts (removed 2026-12-03): they live on
  their own pages. The page ends with "Let's Talk" (labelled
  "Contact"), also one screen: three equal cards in a row, Email,
  LinkedIn, GitHub (option B3 of 2026-12-05), and under them, centred,
  Case studies and Blog (added 2026-12-06, so the section isn't thin),
  all 140px tall at laptop width (a centred triangle was tried and not
  wanted), stacked full width below 1150px. Each has a thick top edge
  in its own colour: Email brick, as the hero's "Get in touch" (green,
  teal, plum, saffron and more were tried 2026-12-08/09), LinkedIn's
  blue (`--brand-linkedin`) and GitHub's black (ink). Case studies and
  Blog, the site's own pages, have no coloured edge and a clay tile
  (`--surface-2`) with a brick icon (option B of 2026-12-09), so brick
  isn't across both rows. The rows are told apart by a
  label between them, "Or see what I've done first" in soft grey
  between two faint lines (option 2 of 2026-12-09), not by colour
  (quieter or grey bottom cards were tried); the intro is "Tell me what
  you're working on and let's see how I can help." Each mark is
  in its card's colour (`components/BrandMark.tsx`; Email's is a paper
  envelope on a brick tile, not Gmail's logo; the bottom two have their
  section icons in brick on clay tiles and an arrow pointing along, as they stay
  on the site); pale cards alone looked flat
  after the colourful sections above. Name on the first line, detail
  under it (the address, my name, my handle). The address opens a mail
  app; a green copy icon button copies it, for people without one
  (`components/CopyEmail.tsx`). The hero's "Get in touch" scrolls down
  to it, `#contact`, rather than opening a mail app: to the very
  bottom, footer included, on laptops 700px tall or more; elsewhere
  just under the header, so no text is hidden.
  The cards look like every other card on the site (`--surface`,
  `--line`, the shadow). On hover all three seem to lift up and right: only their shadow
  moves, down and left (`--shadow-card-lift`, 200ms), with no hover
  border. Moving the cards themselves blurred or shook their text at
  150% display scaling.
  Every label has an icon (since 2026-12-05): a person for "Developer",
  a belted briefcase for Experience, a fork in the road for
  Background (one way taken, the other dotted: the route I chose), an
  envelope for Contact. Drawn for the idea, not my own details (code,
  travel), which were tried and not wanted; a clock turning back was
  tried for Background. Phones keep three photo columns.
- **Case studies** (`/work`, `/work/<slug>`): long-form write-ups of a
  project: the problem, my role, what I did, the outcome. Fewer, longer,
  more polished. Each has a summary card on the index page.
- **Blog** (`/blog`, `/blog/<slug>`): many short, quick posts: thoughts,
  opinions, research notes, small experiments. Listed newest first,
  filterable by tag.
- **Editor** (`/admin`): protected. Lists every case study and post,
  lets me write a new one, edit or delete one, and publish. Not linked
  from the public site.

Three pages to the public, one to me. Keep it that small.

## 2. Stack

- **Next.js 14 (App Router), React 18, TypeScript**, built as a static
  export (`output: "export"` in `next.config.mjs`): the same framework I
  already work in, file-based routing, and every article becomes a plain
  HTML file at build time. `generateStaticParams` lists the slugs from
  the Markdown files.
- **Plain CSS** in `app/globals.css`, with variables in `:root`. No
  Tailwind, no CSS modules, no UI kit.
- **Markdown** through `unified` + `remark-parse` + `remark-gfm` +
  `remark-rehype` + `rehype-stringify`, with frontmatter read by
  `gray-matter`. Every pipeline that turns Markdown into HTML includes a
  `rehypeSafeLinks` step (as in ReceptionWiz) that takes the address off
  `javascript:` and similar links.
- **Fonts** through `next/font/google` (see §5).
- **Tests:** Vitest for the logic in `lib/` (`tests/unit/`), Playwright
  smoke tests (`tests/e2e/`) that click through each section, run with
  the installed Edge (no browser download).
- **Hosting:** GitHub Pages, deployed by a GitHub Actions workflow
  (`.github/workflows/deploy.yml`: `npm ci`, `npm test`, `next build`,
  upload `out/`, `actions/deploy-pages`) on every push to `main`.
- `images: { unoptimized: true }` and `trailingSlash: true` for Pages.
  If the site is served from `<user>.github.io/<repo>` rather than its
  own domain, set `basePath` from one place; a custom domain (with a
  `public/CNAME`) is better and needs none.

## 3. Content as files

```
content/
  work/<slug>.md      case studies
  blog/<slug>.md      blog posts
  about.md            the About page's body
  travel.md           "My journey": the story and photos
                      (title, photos: [{src, caption}]) at the very
                      bottom of the About page; not in the editor yet
public/media/         images, referenced as /media/<file>
public/media/travel/thumbs/
                      600px-wide copies of the travel photos for the
                      mosaic (the full ones open in the lightbox)
public/media/og-image.png
                      the 1200 × 630 link-preview picture (photo,
                      title, tagline); redraw it if the tagline changes
```

Frontmatter, checked by one schema in `lib/content/` (a post with a
missing or wrong field fails the build with a plain message naming the
file, never silently):

```yaml
# both
title: "…"
date: 2026-12-02        # published date; sorts the lists
summary: "…"            # one or two sentences, used on cards and in <meta>
tags: [react, research]
draft: false            # drafts are built only in development
updated: 2026-12-10     # optional
cover: /media/….jpg     # optional, shown on the card

# case studies only, all optional
pageImage: /media/….jpg # top of the case study's own page, centred,
                        # sized so title, summary, details and image
                        # fill the first screen with 40px to spare
                        # (560–1200px wide; phones natural), with a
                        # brick border made to show as 10px at 861px
                        # wide (the cover is cropped for the card);
                        # the cover is used if missing. Not in the
                        # editor's form yet, but kept on save
client: "…"             # or "My own business" / "Personal project"
role: "…"
year: 2026
outcome: "…"            # one line, shown on the card if there's no figure
figure: "80–90%"        # a big headline number on the card (≤12 chars)
figureLabel: "…"        # what it means (≤40 chars); both or neither
```

- The slug is the file name (kebab-case), never stored twice.
- **Case study sections** (option C, chosen 2026-12-15): the same five
  steps every time, each heading written for that case study, with
  the step as a fixed brick label and icon above it. Written as
  `## The problem: <heading>`; the labels are "The problem", "What I
  built", "How it works", "Where it is now" and "What I learned"
  (`lib/rehype-section-labels.ts`). Other headings are left as they
  are.
- Reading time is worked out from the text, never typed in.
- `lib/content/` does all reading, parsing, sorting and filtering;
  pages only call it. Unit-test it (sorting, drafts hidden, tags,
  slug rules, the schema's errors).
- An RSS feed (`/feed.xml`) and a sitemap are generated at build time.

## 4. The protected editor

GitHub Pages can't run code on a server, so the editor runs in the
browser and saves by committing to the repository through the GitHub
REST API. **The protection is GitHub's, not the page's:** anyone can
load `/admin`, but nothing can be saved without a token that can write
to the repository.

- **Sign-in:** a fine-grained personal access token, scoped to this
  repository only, with "Contents: read and write" and nothing else, and
  an expiry. Pasted once on `/admin`, checked with one API call, and
  kept in `localStorage` on my own computers only, with a clear "Sign
  out on this computer" that removes it. Never put the token in the
  repository, an environment variable baked into the build, or a URL.
  (If I later want a proper login, the upgrade is a GitHub OAuth app
  with a tiny token-exchange function, e.g. Cloudflare Workers, or
  Decap CMS; ask before adding either.)
- A password field on its own is **not** protection on a static site
  (its check would be in the public JavaScript): don't build one.
- `/admin` has `noindex`, isn't linked from the site, and is left out
  of the sitemap.
- **Lists:** every case study and post, drafts included, read through
  the API (so it shows what's committed, not what was last deployed),
  newest first, with draft / published shown quietly.
- **Writing:** a form for the frontmatter (title, summary, tags, date,
  draft, and the case-study fields) and a body editor. Either Tiptap
  (as in ReceptionWiz, saved as Markdown with `turndown`) or a Markdown
  text area with a live preview beside it rendered by the same pipeline
  as the public site. Recommend one with trade-offs and ask before
  building it.
- **Images:** dropped or pasted into the editor, committed to
  `public/media/` with a safe, unique file name, and inserted as
  Markdown.
- **Saving:** one commit per save (`content: Update "<title>"`), with a
  sticky Save / Cancel bar that stays in reach on long articles. Guard
  against overwriting: send the file's `sha` from when it was opened,
  and if GitHub says it has changed (409), say so plainly and offer to
  reload rather than overwrite. Warn before leaving with unsaved
  changes. Keep an unsaved draft in `localStorage` so a closed tab
  loses nothing.
- **After saving:** show that the site is rebuilding, then that it's
  live, by checking the latest Actions run, with a link to the page.
- **Deleting:** asks "Are you sure?" first (the confirm pop-up below),
  then deletes the file in one commit.
- Errors from GitHub are logged to the console and shown as plain
  sentences ("Couldn't save: your sign-in has expired. Paste a new
  token."), never GitHub's own error text.

## 5. Look and feel

Light, calm, warm. A warm paper page, near-black ink, one brick-red
accent, generous space, and a serif display face for headings. Quiet
until you interact with it.

### Colours

All colours are variables in `:root`: reuse them; never write one-off
hex values in rules.

```css
:root {
  --bg: #f1e8d8;          /* page: warm paper */
  --surface: #faf4ea;     /* cards, pop-ups: a lighter sheet on it */
  --surface-2: #e6dac5;   /* raised bits, scrollbar thumbs */
  --ink: #1f1c18;         /* content text: warm near-black */
  --ink-soft: #6b645a;    /* metadata, explanations, dates */

  --accent: #9a3b2a;      /* brick: links, focus rings, the main button */
  --accent-deep: #7a2c1f; /* the accent on hover */
  --on-accent: #faf4ea;   /* text on the accent */

  --line: rgba(31, 28, 24, 0.13);      /* card borders, dividers */
  --line-soft: rgba(31, 28, 24, 0.08); /* the header's bottom edge */
  --row-band: color-mix(in srgb, var(--ink) 3%, transparent); /* also the menu's current page */

  --alert: #b3261e;       /* errors, destructive actions */
  --success: #316b4c;     /* "Saved", the hero's status */
  --dim: 31 28 24;        /* behind pop-ups: rgb(var(--dim) / 0.5) */

  /* Each section's colour for its icon, eyebrow and tag chips: all
     brick since 2026-12-04 (plum and moss were tried). */
  --tint-about: var(--accent);
  --tint-work: var(--accent);
  --tint-blog: var(--accent);
}
```

- Text hierarchy: ink for content, soft grey for metadata; secondary
  detail goes **smaller and greyer**, not into a new colour.
- Section tints (all brick now, one theme colour) are used sparingly
  (an icon, an eyebrow label, an outlined chip): never as large fills.
- The brick accent is for the one main action in a view (the primary
  button) and the occasional big number. Everything else is quiet.
- The page is plain paper, no gradients; cards are a lighter sheet with
  a soft warm shadow. The header is solid, the same colour as the page,
  so nothing shows through it and only its divider marks it.

### Type

- **Display:** Fraunces (500, 600; 900 for big numbers) for headings,
  article titles and big figures. Weight 600 for headings.
- **Body:** IBM Plex Sans (400, 500, 600), 17px, line-height 1.6,
  antialiased.
- **Logo / wordmark:** Manrope 700.
- Fluid heading sizes with `clamp()`:
  - page `h1`: `clamp(2.3rem, 4.6vw, 3.6rem)`, line-height 1.06,
    letter-spacing -0.01em; the home hero's is larger,
    `clamp(2.3rem, 4.67vw, 4.2rem)`, with a 1.5rem lead
  - section `h2`: `clamp(1.8rem, 3.2vw, 2.5rem)`, line-height 1.12
  - article body `h2`: 1.32em; `h3`: 1em, weight 600, body font (in
    em, so they scale with the 24px text)
  - big numbers: `clamp(3rem, 4.6vw, 4rem)`, letter-spacing -0.02em,
    in the brick accent
- `text-wrap: balance` on headings, `text-wrap: pretty` on leads.
- **Eyebrow labels** above section headings: 0.8rem, weight 600,
  uppercase, letter-spacing 0.08em, in the section's tint, with its
  icon. The only place capitals are used: never put names in capitals.
- **Lead paragraphs**: 1.15rem, soft grey, max ~620px wide.
- Article text (case studies and posts) is the same as the About
  text: the full page width (1200px) at 24px at laptop width
  (`clamp(1.2rem, 1.67vw, 1.5rem)`), about 100 characters a line, so
  the site reads the same everywhere (agreed 2026-12-13; 68ch at 17px
  looked cut short).
- British English, sentence case everywhere ("Case studies", not "Case
  Studies"), except the home page's section headings, which are in
  title case ("What I Do", "My Journey"; chosen 2026-12-03).

### Shape and layout

- **One rounding** for everything boxed (cards, buttons, fields, tags,
  pop-ups): `--radius: 15px`. Only tiny marks (tick boxes, scrollbars,
  small tags) are smaller.
- **Cards:** `--surface` background, 1px `--line` border, the radius,
  a deep soft shadow (`0 30px 70px -30px rgba(0, 0, 0, 0.55)`),
  padding 40px 44px (28px 24px on phones). Case study and post cards
  on the index pages share one card component. Every card, the home
  page's contact cards included, looks the same and lifts by its
  shadow on hover (`--shadow-card-lift`, 200ms), never by a border.
- A card's heading row (`.card-head`): a thin line icon, the heading,
  and a subtle divider under it; icon buttons in the top-right corner,
  20px in from the edges (14px on phones).
- Page width: content max about 1200px with a 56px side gutter on
  anything wider than a phone (16px on phones); grow gently only on very
  wide monitors, so they aren't mostly empty.
- **Header:** sticky, slightly translucent with a light backdrop blur,
  a 1px `--line-soft` bottom edge. Wordmark on the left; About, Case
  studies, Blog on the right; the current one marked quietly.
- **Footer:** small and grey: © year (worked out, never typed), links to
  email, LinkedIn, GitHub. No RSS link: the feed is found through the
  `<link rel="alternate">` tag in each page's head.
- A quiet breadcrumb above an article ("Blog › Post title"), small and
  grey, the current page in ink, a thin chevron between.
- Responsive: test at 375px, ≤640px, tablet, laptop, and very wide and
  very tall windows. No horizontal scroll at any width.

### Buttons, links and controls

- **Primary button:** 48px tall (40px small), padding 0 24px, the
  radius, weight 600, 0.95rem, paper-coloured text on the brick accent; hover
  brightens slightly (`filter: brightness(1.06)`).
- **Quiet button:** transparent, ink text, `--line` border that turns
  `--accent` on hover.
- **Icon buttons:** square 41px, icon only, with a `title` and an
  `aria-label`, muted until hover or focus. Add a word only when the
  icon alone isn't obvious.
- **Focus:** a 2px `--accent` outline, offset 2–3px, on
  `:focus-visible` for every interactive element.
- Links in articles: ink with a faint underline (`--line`) that turns
  brick on hover.
- **Icons:** thin line icons, 24px grid, 1.7 stroke, muted ink, drawn
  as inline SVG paths in one `SectionIcon.tsx`-style component, one per
  section (a person / a magnifying glass / a pen).
  Decorative ones are `aria-hidden`.
- Thin, faint scrollbars (`scrollbar-width: thin`,
  `--surface-2` thumb on transparent) on inner scrolling areas. The
  page's own scrollbar keeps its full width, in paper colours with a
  darker thumb so it can still be found.
- Lists of rows (the editor's lists, tag lists) use a faint band behind
  every other row (`--row-band`) instead of lines.

### Pop-ups

ⓘ tooltips, menus and the confirm dialog share one look: `--surface`
background, a bold title with a divider under it, opening 10px below
what opened them. The page dims behind them, more the more deliberately
they were opened: gently for what opens on hover (opacity 0.35), more
for what was clicked open (0.5), most for a decision such as "Delete
this post?" (0.65), over the ink (`--dim`), fading in 150ms. Things that
open on hover wait 400ms first (so a passing pointer opens nothing);
click or keyboard focus opens them at once. Single-message pop-ups are
440px wide.

### Motion

One shared timing for everything that moves, as CSS variables in
`app/globals.css` (`--motion-duration: 600ms`, `--motion-easing:
cubic-bezier(0.4, 0, 0.2, 1)`, `--quick: 150ms`, `--hover-delay:
400ms`). If JavaScript ever needs them, mirror them in `lib/motion.ts`.

- Small state changes (hover colours, borders): 150ms with the same
  easing. Everything that moves or reveals: 600ms.
- Calm and purposeful: content fading and rising slightly into place as
  it scrolls into view (once, not on every scroll), cards expanding,
  lists reordering smoothly, deleted items folding away rather than
  vanishing.
- **No attention-grabbing effects:** no flashing, pulsing, bouncing,
  parallax or auto-playing carousels. The one allowed exception is a
  soft shimmer on something being saved.
- The same motion for everyone: `prefers-reduced-motion` is
  deliberately not honoured, so don't add checks for it.

### Feedback

- Optimistic UI for one-click actions, with rollback and a plain error
  if the save fails.
- A Save button turns green with a tick ("Saved") for a moment after
  saving.
- Empty states say what goes there and how to add it, in one sentence.

## 6. Accessibility and quality

- Semantic HTML (`header`, `nav`, `main`, `article`, `time`), one `h1`
  per page, labels on every field, keyboard access to everything, a
  "Skip to content" link, alt text on every image (the editor asks for
  it when an image is added).
- Contrast at least WCAG AA; check new colour pairs.
- Each page has a proper `<title>`, description, Open Graph tags (title,
  summary, cover image) and a canonical URL.
- Fast: static HTML, fonts self-hosted through `next/font`, images
  sized, no client JavaScript on public pages beyond what they need.

## 7. Where code goes

- `app/`: routes only (pages, layouts).
- `components/`: React components and hooks (PascalCase files).
- `lib/`: everything else, by feature: `lib/content/` (reading and
  parsing Markdown), `lib/editor/` (GitHub API, drafts), plus shared
  helpers (`markdown.ts`, `rehype-safe-links.ts`, `site.ts`). Files in
  `lib/` are kebab-case.
- Shared logic in one place, never duplicated per section (case studies
  and blog posts share one content module and one card, configured per
  section, like ReceptionWiz's "notices").

## 8. Code conventions

- **Comments explain why**, not what: the reason for a choice, the edge
  case it handles, what would go wrong otherwise. Wrapped at ~76
  characters, written in plain sentences.
- Descriptive names, small focused helpers, early returns, no clever
  one-liners.
- Messages shown to people are plain and friendly, never a library's
  or service's raw error text.
- HTML shown with `dangerouslySetInnerHTML` gets a memoised `{ __html }`
  object.
- Check with `npx tsc --noEmit` and `npm test` after changes. Never run
  `next build` while `npm run dev` is running (it breaks the dev
  server); if it happens, stop it, delete `.next`, restart.
- Add or update a test when adding or changing a feature. **Don't run
  the Playwright tests after a change: only when I ask, which I do
  before committing.**
- Secrets never in the repository (the editor's token lives only in
  the browser).
- Keep the repository to what the site uses: no unused images, files or
  tool settings.

## 9. How I like to work

- I iterate on visual details in small steps ("1px larger", "a little
  more subtle", "reverse that"). Make exactly the requested change, keep
  the reply short, and name the value it's now at. Keep changes small
  and easy to undo.
- When I give wording (headings, labels, bios), use it verbatim.
- For visual choices (layouts, card designs, icons, the hero), show
  several options side by side as a visual mockup at real size; I'll
  pick.
- When pointing me to something, give the path from the project root
  plus the line (`components/PostCard.tsx:42`).
- When I ask for an opinion or "is it worth it?", give a clear
  recommendation with trade-offs (often a short table) and ask before
  building. When I say "use your judgement", decide, then explain
  briefly.
- If a request is ambiguous, pick the most likely reading, say which,
  and offer the alternative.
- Verify changes in the running site (localhost:3001), measuring rather
  than assuming, and say clearly what was and wasn't verified. Clean up
  any test content created.
- Point out problems or risks (privacy, data loss, UX friction), but
  don't make unrequested changes beyond small, directly related fixes,
  and mention those.
- Windows and PowerShell: give commands as PowerShell.
- No commits unless I ask. When I do: each commit on its own branch,
  pushed, then `main` fast-forwarded to it.

## 10. Still to do

- Playwright smoke tests for each section and the editor (against a
  mocked GitHub API, so tests never commit).

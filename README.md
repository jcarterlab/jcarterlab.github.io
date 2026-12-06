# jcarterlab.github.io

My personal site: who I am as a freelance developer, case studies of my
work, and a blog. Built with Next.js and React as a static site, with
the content as Markdown files in this repository, and hosted on GitHub
Pages.

## Running it locally

```powershell
npm install
npm run dev
```

Then open http://localhost:3001. Drafts show locally and nowhere else.

## Writing

Each case study is a Markdown file in `content/work/`, each post one in
`content/blog/`, and the About text is `content/about.md`. The travel
story and photos at the bottom of the About page are in
`content/travel.md` (photos in `public/media/travel/`). Images go in
`public/media/` and are referenced as `/media/<file>`. The file name is
the page's address (`content/blog/my-post.md` → `/blog/my-post/`).

The frontmatter at the top of each file is checked when the site builds;
a missing or misspelt field stops the build with a message naming the
file. See `CLAUDE.md` §3 for the fields.

Or use the editor at `/admin` (not linked from the site). Sign in once
with a fine-grained GitHub token (the sign-in page explains how to make
one); it's kept in that browser only. Each save is one commit to `main`,
which redeploys the site, and the editor shows when it's live. New posts
start as drafts: untick "Draft" to publish.

## Deploying

Every push to `main` runs `.github/workflows/deploy.yml`: install, test,
build, then publish `out/` to GitHub Pages. A change is live a minute or
two later.

## Checks

```powershell
npx tsc --noEmit
npm test
```

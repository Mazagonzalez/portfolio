# AMG - devel

Personal portfolio of **Carlos Maza**, frontend developer from Barranquilla, Colombia.

Live: [amg-devel.vercel.app](https://amg-devel.vercel.app)

## Stack

- [Astro 7](https://astro.build) with view transitions and content collections
- Plain CSS and TypeScript, without a UI framework
- Vercel Web Analytics and Speed Insights (production deployments only)

## Getting started

Requires Node.js 22.12 or newer.

```sh
pnpm install
pnpm dev       # http://localhost:4321
pnpm build     # output in ./.vercel/output
pnpm check     # type-check .astro and .ts files
pnpm preview   # serve the production build
```

## Project structure

```text
public/             CV and favicon
src/
├── assets/
│   └── projects/   project screenshots (optimized by Astro)
├── components/
│   ├── layout/     <head>, navigation, language detection, analytics
│   ├── projects/   board with the screens of a case study
│   └── cursor.astro  a cursor of the team with what it says
├── content/
│   └── projects/   one Markdown file per project (case studies), their Spanish text in es/
├── data/           content: experience, skills, social links, songs
├── layouts/        the home page's (construction) and everyone else's (page)
├── pages/          home, about, all the projects, case studies, 404, social images (og)
├── scripts/        one per page; construction/ is the home page
└── styles/         base.css is shared by every page, page.css by all but the home one
```

## Home page

The home page starts as unstyled HTML and builds itself while you scroll: a team
of Figma-like cursors arranges every piece, a code panel "compiles" and things
break on purpose. It has its own layout because each section needs the
browser's default styles.

- `src/pages/index.astro` renders the content from `src/data` and
  `src/content`, so it works without JavaScript and with reduced motion.
- `src/scripts/construction/index.js` is the engine, where everything depends on
  the scroll position. `intro.js` is the opening meeting.
- The 3 a.m. songs and the link to my playlist are in `src/data/songs.ts`.
- That room also shows what I am listening to on Spotify, or the last song I
  played, through `src/pages/api/now-playing.ts` (a Vercel function). It needs
  `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN` in
  Vercel; without them it stays hidden. `pnpm dev` asks the published site when
  they are not in `.env`. To get a new refresh token, use
  `scripts/spotify-auth.mjs` from the tag `v1`.

## Blog drafts by Gemini

Every Monday `.github/workflows/blog.yml` asks Gemini (free tier) for a new
post and opens a pull request with it. **Nothing is published until you merge
that PR**, so read it on the Vercel preview and edit it if needed. Posts made
this way have `ai: true` and a small "AI-assisted" label.

- **What to write about:** the first unchecked idea in `scripts/blog/topics.md`.
  When the list runs out, Gemini picks a topic that isn't already covered.
- **Voice and audience:** `scripts/blog/persona.md`. Edit it to steer the blog.
- **Run it now:** Actions → Blog post → Run workflow (you can type a topic).
- **Locally:** put `GEMINI_API_KEY` in `.env` and run `pnpm blog:generate`,
  or `pnpm blog:generate "Your topic"`.

One-time setup in GitHub (Settings → Secrets and variables → Actions):

1. Create a key in [Google AI Studio](https://aistudio.google.com/apikey) and
   save it as the secret `GEMINI_API_KEY`.
2. Let the workflow open PRs: Settings → Actions → General → Workflow
   permissions → *Allow GitHub Actions to create and approve pull requests*.
3. Optional but recommended: a
   [fine-grained token](https://github.com/settings/personal-access-tokens)
   for this repo with *Contents* and *Pull requests* read/write, saved as the
   secret `BLOG_BOT_TOKEN`. Without it, GitHub doesn't run the `Check`
   workflow on the bot's PRs, and they can only be merged by bypassing the rules.
4. Optional: the variable `GEMINI_MODEL` to use a specific model. By default
   it tries `gemini-3.8-flash` and falls back to older Flash models. When a
   model is overloaded (503) or rate limited (429), it waits and asks again
   before moving on to the next one.

Note: on the free tier, Google may use prompts and responses to improve its
products. The script only sends public info (the persona and post titles).

## Continuous integration

Every pull request runs `.github/workflows/check.yml`: a clean `pnpm install --frozen-lockfile`, a
type check (`pnpm check`) and a full build. If either step fails, the PR
shows a red check before anything reaches `main`.

## Design versions

Every design that gets replaced is kept as a tag, so its code can leave the
repo: `v1` is the dark portfolio with glass cards, `v2` the site that builds itself
(the current one) and `star-wars` a home that was never published.

```sh
git switch --detach v1   # look at an old design
git switch -             # come back
```

## Languages

English lives at `/` and Spanish at `/es`. A visitor with the browser in Spanish
who arrives at an English page goes to its Spanish version; any other language
stays in English. The language picked by hand is remembered
(`src/components/layout/detect-language.astro`).

## Adding a project

1. Copy `src/content/projects/_template.md` to `src/content/projects/<slug>.md`.
   The filename becomes the URL: `/projects/<slug>`.
2. Put the screenshots in `src/assets/projects/<slug>/` (PNG, JPG or WebP, any
   size) and list them in `images`. Astro generates responsive WebP versions,
   and the first image is used as the cover and the social preview. The others
   and the phone ones (`mobile`) go to the board.
3. Write the case study below the frontmatter (challenge, what you built,
   results). The board goes after the first `##` section. Without it the project
   has no page: it only appears in `/projects`, linked to its site.
   Its Spanish version goes in `src/content/projects/es/<slug>.md`, only the text.
4. Pick its `order`. The first seven case studies are on the home page.
5. Optional: add `notes`, the jokes the team leaves on the board. Translate them
   in `src/i18n/es.json`.

The frontmatter is validated in `src/content.config.ts`, so a missing field or
a wrong image path fails the build with a clear error.

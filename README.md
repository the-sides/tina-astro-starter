# Cena

When I think of **John Cena**, I think of two things

1. 🤝 How **unbelievably charitable** he is.
2. 🫥 His **invisibility**

That's the motivation of this application. I found and modified this [starter kit](https://github.com/tinacms/tina-astro-starter) to allow a **non-developer** to get rolling **ridiculously fast** with a website he can.

1. **Get deployed for free** using [Vercel](https://vercel.com), the only cost should be the **yearly domain renewal**.
2. **Edit with a CMS**, including **creating new pages**.

The only development that would need to be done, would be:

- "basic" **html/astro**,
- **CSS-styling** (using [tailwind](https://tailwindcss.com/docs))
- and **[Tina CMS](https://tina.io/docs) schema edits**.

When in a crunch, ideally **an [agent](./AGENTS.md)** should be able to jump in and provide guidance.

> [!IMPORTANT]
> **"Free" comes with limits.** Check them before you launch:
>
> - **Vercel's free (Hobby) plan is for personal, non-commercial use only.**
>   A site for a business that makes money needs Vercel Pro, or a word with
>   Vercel Support first. See [Vercel's fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines).
> - **TinaCloud's free plan covers a small number of editors** (about 2 at
>   the time of writing). See [tina.io/pricing](https://tina.io/pricing).
>
> For a personal site, a club, a charity or a portfolio, both stay free.
> For a business site, host on **Cloudflare** instead: its free plan has no
> non-commercial rule. See [Putting it online](#putting-it-online).

---

## Who does what

| You are… | You'll mostly… | Start here |
|---|---|---|
| 🙋 **The site owner** | Edit text and images, add pages, change the menu, all in the browser | [Editing your site](#editing-your-site-no-code) |
| 🛠️ **The developer** (even a beginner) | Make new page sections ("blocks") and style them | [The blocks guide](./src/components/blocks/README.md) |
| 🤖 **An AI agent** | Help either of the above when they're stuck | [`AGENTS.md`](./AGENTS.md) |

---

## Editing your site (no code)

Everything happens at **`yoursite.com/admin`**.

### Change something on a page

1. Go to `yoursite.com/admin` and log in.
2. Open **Pages** and pick a page. Your page appears on the right.
3. **Click anything on the page** to jump to it in the sidebar, or edit in
   the sidebar directly.
4. Click **Save**. The live site updates within about a minute.

### Make a new page

1. In **Pages**, create a new page.
2. Its **file name becomes the web address**: a page called `about` lives at
   `yoursite.com/about`. (The page called `home` is the homepage.)
3. Fill in the **Meta Title**: what shows in the browser tab and in Google.
4. Under **Page Sections**, click **+** and add sections (blocks): a hero,
   some text, pricing, a video… Drag them into order.
5. **Save.**
6. Want it in the menu? See the next section.

### Change the menu, logo, site name or footer

Open **Global Config**. It holds everything that's the same on every page:

- **Site Identity & SEO**: site name, logo, the description Google shows.
- **Navigation Menu**: the links across the top. Add one with the label
  and the address (e.g. `/about`).
- **Contact links**: the icons in the footer.

### Need a kind of section that doesn't exist yet?

Ask your developer (or an AI agent) for a new **block**. Once it's built,
it appears in the **+** menu for every page.

---

## Running it on your computer

You need [Node.js](https://nodejs.org) installed, version 22 or 24 (TinaCMS
doesn't support newer versions yet). It comes with npm, which this project
uses: `package-lock.json` is the committed lockfile, so don't use pnpm,
yarn, or bun here.

Install everything:

```sh
npm install
```

Start the site, then edit visually at <http://localhost:4321/admin>:

```sh
npm run dev
```

When you run it locally, saving in the editor writes straight into the files
in `src/content/`. Commit them like any other change.

![homepage](./public/home-page.png)

**Figure: Homepage UI**

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site and the editor locally. |
| `npm run new-block <name>` | Makes a new page section. See the [blocks guide](./src/components/blocks/README.md). |
| `npm run build` | Builds for production. Uses TinaCloud if its credentials are set; otherwise builds from the content files in the repo (and says so). |
| `npm run build:local` | Builds without TinaCloud, for testing. |
| `npm run preview` | Serves the built site locally (after a build). |
| `npx astro check` | Finds type errors, with file and line numbers. |
| `DEPLOY_TARGET=cloudflare npm run build` then `npx wrangler dev` | Builds and runs the site the way Cloudflare will, at http://localhost:8787. |

---

## Adding a page block

Pages are built from **blocks** (Hero, Pricing, Stats…). To make a new one:

```sh
npm run new-block faq
```

Then restart `npm run dev` and edit the two files it creates.

> [!TIP]
> **📖 New to this? Read the [blocks guide](./src/components/blocks/README.md).**
> It has a 10-minute tutorial, copy-paste recipes for every kind of field,
> and a fix for every error you're likely to hit.

---

## Putting it online

### Pick a host

Both are free. **Cloudflare is the one to pick** unless you have a reason not to:

| | **Cloudflare** (recommended) | **Vercel** |
|---|---|---|
| Business sites allowed on the free plan? | ✅ Yes | ❌ No (personal/non-commercial only) |
| An editor save goes live in… | ~1–3 minutes (the site rebuilds) | ~1 minute |
| Live preview while editing | ✅ (see the note below) | ✅ |
| One-click button | [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/the-sides/tina-astro-starter) | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fthe-sides%2Ftina-astro-starter&project-name=cena&repository-name=cena) |

**Pick Vercel only for a personal site where edits going live in ~1 minute
instead of ~2 matters to you.**

> [!NOTE]
> The buttons copy this project into **your own GitHub account** and put it
> online. The first deploy works straight away, built from the content files
> in the repo. The editor at `/admin` starts working after step 2 below.

### First deploy, step by step

1. **Click a button above** and follow the host's sign-up steps. (If you
   already have your own copy on GitHub, import it at the host instead:
   Cloudflare → **Workers & Pages → Create → Import a repository**;
   Vercel → **Add New → Project**.)
2. **Set up TinaCloud** (the online editor's login and save button):
   1. Create a free project at [app.tina.io](https://app.tina.io) and
      connect it to **your** GitHub copy of the site.
   2. Copy its **Client ID** and a **read-only token**.
3. **Give the host three values** (from [`.env.example`](./.env.example)):

   | Name | Value |
   |---|---|
   | `PUBLIC_TINA_CLIENT_ID` | The Client ID from TinaCloud |
   | `TINA_TOKEN` | The token from TinaCloud |
   | `SITE_URL` | Your site's address, e.g. `https://example.com` (fill in after step 5) |

   - **Cloudflare:** Worker → **Settings → Build → Build variables and
     secrets**. ⚠️ Not the "Variables and Secrets" box higher up the page:
     those only reach the running site, and these values are needed while
     it *builds*.
   - **Vercel:** project → **Settings → Environment Variables**.
4. **Redeploy** so the values take effect:
   - **Cloudflare:** **Deployments** → **⋯** next to the newest build →
     **Retry build**.
   - **Vercel:** **Deployments** → **⋯** on the newest one → **Redeploy**.
5. **Add your domain:**
   - **Cloudflare:** **Settings → Domains & Routes → Add → Custom domain**.
   - **Vercel:** **Settings → Domains**.

   Then set `SITE_URL` to it (step 3), and add it to your TinaCloud
   project's site URLs so `/admin` works there.

From then on, **every save in the editor goes live by itself** (see the
table above for how fast). Nobody has to redeploy anything.

On Cloudflare, a **brand-new page** shows "Lost in space" in the editor's
preview until its first rebuild finishes. The editor says so, links to the
page's form so you can keep working, and refreshes the preview by itself
when the page is ready.

> [!NOTE]
> **Cloudflare's free plan gives each request 10 ms of computer time.** The
> public site never comes close (its pages are built ahead of time). The
> editor's *live preview* is rendered on demand and might go over; if it
> does, the preview stops updating but **saving still works**. Cloudflare's
> $5/month plan removes the limit.

### Missing TinaCloud credentials

Without `PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN`, `npm run build` doesn't
fail: it prints a warning and builds the site from the content files in the
repo. The site works; `/admin` doesn't until you add the two values (step 3
above) and redeploy.

`npm run build:local` always builds that way, even when the values are set.

### How deploys work (the technical detail)

`astro.config.mjs` picks an [adapter](https://docs.astro.build/en/guides/on-demand-rendering/)
(the piece that fits the site to a host) by looking at where it's building:

| Where | Adapter | Pages | An editor save goes live… |
|---|---|---|---|
| Vercel, TinaCloud set up | [Vercel](https://docs.astro.build/en/guides/integrations-guide/vercel/) | Rendered on request and cached (ISR, "incremental static regeneration") | Within ~60 s (the cache refreshes) |
| Cloudflare (Workers Builds) | [Cloudflare](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) | Built ahead of time as plain HTML | After the rebuild (~1–3 min) |
| Anywhere without TinaCloud | (whichever applies) | Built ahead of time as plain HTML | After the next build |
| Anywhere else (e.g. `npm run preview`) | [Node](https://docs.astro.build/en/guides/integrations-guide/node/) | | |

Either way, `/tina-island` (the editor's live preview) is rendered on every
request and never cached, and the 404 page and sitemap are built once per
deploy.

Every editor save is a git commit, which triggers a rebuild on either host.
On Vercel, ISR gets the edit live before that rebuild finishes, which means
the running site fetches content from TinaCloud: `TINA_TOKEN` must be in
Vercel's environment variables, not only available at build time. On
Cloudflare the pages are built ahead of time, so the values are only needed
as **build** variables.

Cloudflare is detected by `WORKERS_CI` (set by Workers Builds). To build for
it anywhere else, set `DEPLOY_TARGET=cloudflare`. Its settings live in
[`wrangler.jsonc`](./wrangler.jsonc).

`SITE_URL` feeds the sitemap and OpenGraph (link preview) tags. Without it,
Vercel uses its deploy URL; on Cloudflare, links fall back to `localhost`, so
set it there.

---

## Getting help from an AI agent

This repo is set up so an AI coding agent (Claude Code, Codex, Cursor, …)
can pick it up cold. [`AGENTS.md`](./AGENTS.md) tells it what the project
is for, who it's helping, how everything fits together, and the traps to
avoid.

Open the project in your agent and ask in plain words, for example:

- *"Make a new block for our team members, with a photo, name and role for each person."*
- *"The FAQ block looks cramped on phones. Can you fix the spacing?"*
- *"`npm run dev` won't start. Here's the error: …"*
- *"Walk me through adding a dropdown field to the Pricing block."*

---

## Under the hood

- [Astro](https://docs.astro.build) builds the pages.
- [TinaCMS](https://tina.io/docs) is the visual editor, via
  [`@tinacms/astro`](https://www.npmjs.com/package/@tinacms/astro), a
  vanilla-JS bridge with no React in the page itself.
- [Tailwind CSS v4](https://tailwindcss.com/docs) for styling.
- Blocks included: Hero, Callout, Features, Stats, CTA, Content,
  Testimonial, Video, Split and Pricing.
- Tina-ember space theme.
- Markdown and MDX with `<TinaMarkdown>` rich-text rendering.
- Collections for Pages and Global Config.
- Astro view transitions, SEO meta, OpenGraph, and sitemap.
- Icons via [`astro-icon`](https://github.com/natemoo-re/astro-icon) and the
  [Tabler](https://tabler.io/icons) set.

### A note on React

`react` and `react-dom` are both pinned to the same version (`^19.2.7`) in
`devDependencies` for the TinaCMS admin UI build only. The site itself ships
zero React. The pin keeps the two packages locked in lockstep. Without it,
the package manager's peer auto-install can pair mismatched `react` /
`react-dom` versions and the admin crashes on init (`Cannot read properties
of undefined (reading 'ReactCurrentDispatcher')`). This is tracked in
[tinacms#6985](https://github.com/tinacms/tinacms/issues/6985); remove the
pin once Tina declares `react` / `react-dom` as direct dependencies.

### Learn more

- [TinaCMS documentation](https://tina.io/docs) and the [TinaCMS Discord](https://discord.gg/cG2UNREu)
- [Astro documentation](https://docs.astro.build)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)

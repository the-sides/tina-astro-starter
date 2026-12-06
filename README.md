This is a [TinaCMS](https://tina.io/) starter project.

Edit your site visually in the browser, ship it as fast static HTML.

## Getting started

You only need [Node.js](https://nodejs.org) installed, version 22 or 24 (TinaCMS doesn't support newer versions yet). It comes with npm, which this project uses: `package-lock.json` is the committed lockfile, so don't use pnpm, yarn, or bun here.

Install dependencies:

```sh
npm install
```

Start the dev server, then edit visually at `localhost:4321/admin/`:

```sh
npm run dev
```

![homepage](./public/home-page.png)

**Figure: Homepage UI**

## Features 

- Visual editing via [`@tinacms/astro`](https://www.npmjs.com/package/@tinacms/astro) — a vanilla-JS bridge, with no React in the page tree
- Tailwind CSS v4 block builder: Hero, CTA, Features, Stats, Testimonial, Callout, Content, Split, and Video
- Tina-ember space theme
- Markdown and MDX with `<TinaMarkdown>` rich-text rendering
- Collections for Pages and global Config
- Astro view transitions, SEO meta, OpenGraph, and sitemap
- Icons via [`astro-icon`](https://github.com/natemoo-re/astro-icon) and the Tabler set

## Adding a page block

```sh
npm run new-block pricing
```

Then restart `npm run dev`. Step-by-step guide: [`src/components/blocks/README.md`](./src/components/blocks/README.md).

## Deploying

The site deploys to [Vercel](https://docs.astro.build/en/guides/integrations-guide/vercel/). Pages are split three ways:

| Kind | Pages | Updates |
|---|---|---|
| Built once at deploy | 404, sitemap | On the next deploy |
| Rendered on request, cached on Vercel (ISR) | Home and every CMS page | Within ~60 seconds of a CMS save |
| Never cached | `/tina-island` (live visual editing) | Every request |

Every CMS save is a git commit, which also triggers a normal Vercel rebuild. ISR gets the edit live before that rebuild finishes; the rebuild then refreshes the sitemap. Because cached pages are rendered on request, they fetch content from TinaCloud at runtime, so `TINA_TOKEN` must be set in Vercel's environment variables, not just available at build time.

`astro.config.mjs` uses the Vercel adapter when it detects a Vercel build. Anywhere else (e.g. a local `npm run build:local` then `npm run preview`) it falls back to the [Node](https://docs.astro.build/en/guides/integrations-guide/node/) adapter. `npm run dev` needs neither.

Set `SITE_URL` to your production URL — it feeds the sitemap and OpenGraph tags; see `.env.example`. Without it, the Vercel deploy URL is used.

### Before your first deploy: TinaCloud credentials

The default `npm run build` compiles the CMS against TinaCloud, so it needs your project credentials. Without them it fails fast with `ERR_MISSING_CLOUD_CREDS`. Create a project at [app.tina.io](https://app.tina.io), then set `PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` (see `.env.example`) in your host's environment variables.

To build without TinaCloud — a purely local/offline build with no auth — run `npm run build:local` instead, which skips the cloud checks.

## A note on React

`react` and `react-dom` are both pinned to the same version (`^19.2.7`) in `devDependencies` for the TinaCMS admin UI build only — the site itself ships zero React. The pin keeps the two packages locked in lockstep; without it, the package manager's peer auto-install can pair mismatched `react` / `react-dom` versions and the admin crashes on init (`Cannot read properties of undefined (reading 'ReactCurrentDispatcher')`). This is tracked in [tinacms#6985](https://github.com/tinacms/tinacms/issues/6985); remove the pin once Tina declares `react` / `react-dom` as direct dependencies.

## Want to learn more?

Read the [TinaCMS documentation](https://tina.io/docs) and the [Astro documentation](https://docs.astro.build), or come and say hello in the [TinaCMS Discord server](https://discord.gg/cG2UNREu).

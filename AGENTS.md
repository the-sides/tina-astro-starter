# AGENTS.md: briefing for AI agents working on Cena

Read this before you touch anything. It explains what this project is for,
who you're helping, and the traps that have already caught people.

## What this project is

**Cena** is a website a **non-developer** can own and edit, for the price
of a domain name. It's built on Astro + TinaCMS + Tailwind and hosted on
Vercel or Cloudflare. The name comes from John Cena:

1. **Charitable** → it should cost nothing except the yearly domain renewal.
2. **Invisible** ("you can't see me") → the owner never sees code. They edit
   everything, including creating new pages, in the TinaCMS editor at
   `/admin`.

## Who you're helping

Usually one of these, often in a hurry ("in a crunch"):

- **The site owner.** Not a developer. They use the editor at `/admin`.
  Answer in plain words, with exact clicks. Avoid jargon. If something
  can be done in the editor, tell them how to do it there rather than
  changing code.
- **A beginner developer.** Comfortable with basic HTML, learning Astro,
  Tailwind and Tina schemas. That's the *only* development this project
  should ever need.

**How to communicate:**

- Keep answers short and scannable: numbered steps, one action per step,
  exact commands and file paths.
- Do the thing when asked; explain briefly what you did and why.
- Define any technical word you can't avoid, the first time you use it.
- Point to the relevant section of
  [`src/components/blocks/README.md`](./src/components/blocks/README.md) (the
  blocks guide) rather than re-explaining it at length.

## The three rules (don't break these)

1. **Keep it free.** Don't add paid services, databases, auth providers,
   paid APIs, or anything that needs a server beyond what the free plans of
   Vercel, Cloudflare Workers and TinaCloud give. If a request truly needs one, say so and
   explain the cost *before* building it.
2. **Keep it invisible.** Anything the owner might reasonably want to change
   (text, images, links, colors of a section, whether something shows)
   belongs in a **Tina field**, not hard-coded in a component. Hard-coded
   content is a bug in this project.
3. **Keep it simple.** The maintainer is a beginner. Stick to plain Astro
   components, Tailwind classes, and Tina schemas. **No** React/Vue/Svelte
   on the site, no new frameworks, no clever abstractions, and new npm
   dependencies only when unavoidable (ask first). Copy patterns from
   existing blocks rather than inventing new ones.

## Stack and commands

| | |
|---|---|
| Framework | [Astro](https://docs.astro.build) 6 (on Vercel pages render on request and are cached with ISR; on Cloudflare, or without TinaCloud, they're prebuilt as HTML) |
| CMS | [TinaCMS](https://tina.io/docs) via `@tinacms/astro` (no React in the page itself) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/docs) |
| Hosting | Vercel (Hobby plan) **or** Cloudflare Workers (free plan), TinaCloud for the hosted editor |
| Node | 22 or 24 (TinaCMS doesn't support newer yet) |
| Package manager | **npm only.** `package-lock.json` is the lockfile. Never use pnpm, yarn or bun here. |

```sh
npm run dev                # site + editor at http://localhost:4321 (and /admin)
npm run new-block <name>   # scaffold a new page block (then restart dev)
npx astro check            # type-check everything (should report 0 errors)
npm run build              # production build (falls back to repo content without TinaCloud creds)
npm run build:local        # production build without TinaCloud credentials
DEPLOY_TARGET=cloudflare npm run build && npx wrangler dev   # run it as Cloudflare would (:8787)
```

After `package.json` or `package-lock.json` changes (e.g. a `git pull`), run
`npm install` before anything else, or imports like `@astrojs/cloudflare`
fail.

## How it fits together

```
src/
├── components/
│   ├── blocks/               ← PAGE SECTIONS. Most work happens here.
│   │   ├── README.md         ← the blocks guide (read it)
│   │   ├── schemas.ts        ← list of blocks Tina offers (new-block edits it)
│   │   ├── Blocks.astro      ← renders a page's blocks; auto-discovers components
│   │   └── <name>/           ← one folder per block:
│   │       ├── schema.ts     ←   Tina fields (the form)
│   │       └── <Name>.astro  ←   the HTML (the look); props: { data: BlockOf<'<name>'> }
│   ├── ui/                   ← reusable pieces: Section, Button, Icon, Card, Avatar…
│   └── space/                ← theme decorations: Starfield, Planet, Aurora…
├── content/
│   ├── page/*.mdx            ← PAGE CONTENT, saved by Tina. home.mdx = "/", about.mdx = "/about"
│   └── config/config.json    ← site name, logo, nav menu, footer links ("Global Config" in Tina)
├── lib/data.ts               ← Tina data loaders + BlockOf<'name'> type helper
├── pages/                    ← routes: index.astro (home), [...slug].astro (every other page)
└── styles/global.css         ← Tailwind setup + theme color tokens
tina/
├── config.ts                 ← Tina setup (branch, media, collections)
├── collections/page.ts       ← Pages collection; its blocks come from blocks/schemas.ts
├── collections/global-config.ts
├── tina-lock.json            ← generated schema snapshot. COMMIT IT after schema changes.
└── __generated__/            ← generated by Tina. Never edit. Not committed.
scripts/new-block.mjs         ← the `npm run new-block` command
scripts/build.mjs             ← `npm run build` (TinaCloud, or falls back to repo content)
wrangler.jsonc                ← Cloudflare settings (other hosts ignore it)
```

**Naming contract for blocks:** a block called `pricing` lives in
`blocks/pricing/`, has `name: 'pricing'` in `schema.ts`, its component is
`Pricing.astro`, and Tina's type name is `PageBlocksPricing`. All four must
agree. `npm run new-block` handles it. Multi-word names are camelCase
(`teamMembers` / `TeamMembers.astro`).

## Common tasks

| The user wants… | Do this |
|---|---|
| A new kind of page section | `npm run new-block <name>`, then edit its `schema.ts` and `.astro`. Tell them to restart `npm run dev`. |
| A new field on a section | Add it to that block's `schema.ts`, use it in its `.astro` as `data.<name>`. Recipes: blocks guide → *Field cookbook*. |
| A new page | Content, not code: in Tina, **Pages** → create. File name = URL. (Or create `src/content/page/<slug>.mdx`.) |
| A menu link, logo, site name | Content: Tina → **Global Config** (`src/content/config/config.json`). |
| Styling changes | Tailwind classes in the block's `.astro`. Use theme tokens (`text-muted-foreground`, `bg-primary`, `border`…), not raw colors. Wrap blocks in `<Section>`. |
| A list of things in a section | `type: 'object', list: true` in the schema; `(data.x ?? []).filter(i => i !== null).map(...)` in the component. |

## Traps (each of these has already bitten someone)

1. **New block → restart `npm run dev`.** Tina picks which files to watch
   only at startup, so a new block's `schema.ts` isn't watched until a
   restart. Edits to existing blocks' schemas *are* picked up live.
2. **"Datalayer server is busy on port 9000"** means `npm run dev` is
   already running (probably in the user's terminal). **Don't start a second
   one in the same folder:** it rewrites `tina/__generated__/client.ts` to
   its own port and breaks the user's server. Use theirs
   (`http://localhost:4321`), or test in a copy of the repo placed *inside*
   the repo folder (so Node still finds `node_modules`), on other ports
   (`tinacms dev -p 4011 --datalayer-port 9011 -c "astro dev --port 4398"`).
   Delete the copy afterwards.
3. **Changing a field's type breaks saved content.** For example, adding
   `list: true` to an existing object field. The `.mdx` files still hold the
   old shape and `npm run dev` fails with **"Unable to seed …"** / **"Unable
   to start dev server"**. Fix the named `.mdx` file by hand to match the new
   shape. Same for removing a block that pages still use (`_template: x`).
4. **Renaming a field orphans content.** Old values stay in the `.mdx` under
   the old name. Rename them there too. Changing a `label` is always safe;
   changing a `name` is not.
5. **Every field can be empty** (`null`/`undefined`). Guard everything:
   `{data.x && …}`, `data.x ?? ''`, `data.group?.x`,
   `(data.list ?? []).filter(i => i !== null)`. Numbers: `!= null`, not `&&`
   (0 is falsy).
6. **Rich text** must render via `<TinaMarkdown content={…} components={mdxComponents} />`,
   never `{data.body}`. In `.mdx` frontmatter it's stored as a markdown string.
7. **Type error mentioning "Tina has no types for this block yet"** means
   Tina hasn't regenerated: restart dev, and check the folder name matches
   `name` in `schema.ts`. That message is deliberate (see `BlockOf` in
   `src/lib/data.ts`).
8. **Dates** come as ISO timestamps; `toLocaleDateString` can show the
   wrong day across time zones. Add `timeZone: 'UTC'` if that happens.
9. **`tina-lock.json` changes whenever the schema changes.** Commit it with
   the schema change: TinaCloud uses it.
10. **Don't edit** `Blocks.astro` to add a block, `tina/__generated__/`, or
    `tina/collections/page.ts`'s template list (it reads `blocks/schemas.ts`).
11. **Don't add `export const prerender`** to `src/pages/index.astro` or
    `[...slug].astro`. `astro.config.mjs` (the `cena:prebuild-pages`
    integration) decides per host, and an export there races with the
    `/home` → `/` redirect so the homepage randomly isn't prebuilt.
12. **"getStaticPaths() ignored" warning on Vercel is harmless.** That
    function is only used when pages are prebuilt (Cloudflare, or no
    TinaCloud).
13. **The Cloudflare Worker must stay under 3 MB** (gzipped, free plan). It's
    about 1.3 MB. Code highlighting (Shiki) is switched off for this: its
    grammars alone nearly filled it (`markdown.syntaxHighlight: false`, the
    alias to `src/lib/no-shiki.js`, and a plain `CodeBlock.astro`). Don't
    turn it back on or add heavy dependencies to the server side. Check with
    `DEPLOY_TARGET=cloudflare npm run build && npx wrangler deploy --dry-run`
    (prints "Total Upload … / gzip: …").

## Checking your work

1. `npx astro check` → must report **0 errors**.
2. If a dev server is running, load the affected page, e.g.
   `curl -s -o /dev/null -w "%{http_code}" http://localhost:4321/about`
   → `200`. Check the HTML contains the content you expect.
3. For a new or changed block, also check it with **every field empty**:
   the page must still load.
4. In dev, a block with no component shows a yellow dashed box saying so.
   If you see one, the naming contract is broken.

## Deploying

- The host (Vercel or Cloudflare Workers Builds) builds from GitHub;
  pushing to `main` deploys production. **Don't push without the user's
  go-ahead.** Every CMS save is also a git commit that triggers a rebuild.
- `astro.config.mjs` detects the host (`VERCEL`, or `WORKERS_CI` /
  `DEPLOY_TARGET=cloudflare`) and picks the adapter. `npm run build` is
  `scripts/build.mjs`: without TinaCloud creds it warns and builds with
  `--local` from the repo's content instead of failing, and pages are
  prebuilt.
- **Vercel:** env vars `PUBLIC_TINA_CLIENT_ID`, `TINA_TOKEN` (needed at
  *runtime*, not only build), `SITE_URL`. Pages are cached with ISR and
  refresh ~60 s after a CMS save.
- **Cloudflare:** the same three go in **Settings → Build → Build variables
  and secrets**, *not* the runtime "Variables and Secrets" (pages are
  prebuilt, so they're needed at build time). Edits go live after the
  rebuild (~1–3 min). Until then a *new* page is a 404, so `404.astro`
  shows an editor-only note (only when framed by `/admin`) linking to the
  page's form and reloads itself once the page exists. Branch comes from `WORKERS_CI_BRANCH`
  (`tina/config.ts`). Settings in `wrangler.jsonc` (`nodejs_compat` is
  required: the live-preview route uses `node:async_hooks`).
- **Cloudflare free = 10 ms CPU per request.** Prebuilt pages are served as
  static assets (free, unlimited). Only `/tina-island` (live preview)
  renders on demand, and may exceed it (error 1102): then preview breaks
  but saving still works. The $5/month Workers plan fixes it.
- The README's deploy buttons need the GitHub repo to be **public**.
- `.env.example` keeps every value commented out: the Deploy to Cloudflare
  button prompts for any uncommented one, before TinaCloud can exist.
- Vercel Hobby is **personal, non-commercial use only**. If the site is
  for a business, point them to Cloudflare.

## Content belongs to the owner

`src/content/` is the owner's writing. Don't rewrite or "improve" it
unasked. Only touch it to keep it valid after a schema change (traps 3–4),
and say so when you do.

## Keep the docs true

If you change how something works (the block workflow, commands, folder
layout), update the blocks guide, the root `README.md`, and this file in
the same change.

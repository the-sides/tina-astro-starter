// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';
import tina from '@tinacms/astro/integration';
import { tinaAdminDevRedirect } from '@tinacms/astro/vite';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { hasTinaCloud } from './scripts/tina-cloud.mjs';

// ─── Where is this build running? ──────────────────────────────────────────
// Each host sets its own variable during its builds. Set DEPLOY_TARGET=cloudflare
// yourself to try a Cloudflare build locally (then run `npx wrangler dev`).
const onVercel = Boolean(process.env.VERCEL);
const onCloudflare = Boolean(
	process.env.WORKERS_CI || process.env.CF_PAGES || process.env.DEPLOY_TARGET === 'cloudflare',
);

// ─── Build pages ahead of time, or when someone visits? ────────────────────
// - Vercel (with TinaCloud set up): pages are built when visited and cached for
//   60 s (ISR), so an editor's save is live within ~a minute.
// - Cloudflare: every page is built ahead of time as a plain HTML file. Cloudflare
//   serves those free with no limits, while code that runs per visit gets only
//   10 ms of CPU on the free plan (too little to build a page). A save goes live
//   when the rebuild it triggers finishes (~1–3 min).
// - No TinaCloud yet (e.g. the first deploy from a Deploy button): there's
//   nowhere to fetch content from live, so build it from the repo's files.
// The Tina live-preview route (/tina-island) always runs per request.
const prebuildPages = onCloudflare || !hasTinaCloud();
const CONTENT_PAGES = ['src/pages/index.astro', 'src/pages/[...slug].astro'];

async function getAdapter() {
	if (onVercel) {
		return (await import('@astrojs/vercel')).default({
			isr: { expiration: 60, exclude: ['/tina-island/[name]'] },
		});
	}
	if (onCloudflare) {
		return (await import('@astrojs/cloudflare')).default({
			// Optimize images during the build, not with (paid) Cloudflare Images.
			imageService: 'compile',
		});
	}
	// Anywhere else, e.g. `npm run build:local` then `npm run preview`.
	return (await import('@astrojs/node')).default({ mode: 'standalone' });
}

// The site's public URL, used for the sitemap and OpenGraph tags.
// Prefer an explicit SITE_URL; otherwise use the URL Vercel injects, and
// fall back to localhost for local builds. Cloudflare doesn't provide one, so
// set SITE_URL as a build variable there.
function getSiteUrl() {
	if (process.env.SITE_URL) return process.env.SITE_URL;
	if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
	if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;

	return 'http://localhost:4321';
}

// When pages are built on request, @astrojs/sitemap can't see them, so list the
// CMS pages for it from the content folder. Every CMS save is a commit that
// triggers a rebuild, so this stays current. (Prebuilt pages it finds itself.)
/** @param {string} dir */
function contentSlugs(dir) {
	try {
		return readdirSync(new URL(dir, import.meta.url), { recursive: true })
			.map(String)
			.filter((file) => file.endsWith('.mdx'))
			.map((file) => file.replace(/\\/g, '/').replace(/\.mdx$/, ''));
	} catch {
		return [];
	}
}

/** @param {string} site */
function sitemapPages(site) {
	const pages = contentSlugs('./src/content/page/')
		.filter((slug) => slug !== 'home')
		.map((slug) => `/${slug}/`);
	return ['/', ...pages].map((path) => new URL(path, site).href);
}

const site = getSiteUrl();

// https://astro.build/config
export default defineConfig({
	site,
	output: 'static',
	adapter: await getAdapter(),
	redirects: { '/home': '/' },
	integrations: [
		mdx(),
		sitemap({ customPages: prebuildPages ? [] : sitemapPages(site) }),
		icon(),
		tina(),
		{
			// Tells Astro whether to build the content pages ahead of time (see
			// prebuildPages above). Set here rather than with `export const
			// prerender` in the pages, so it can differ per host.
			name: 'cena:prebuild-pages',
			hooks: {
				'astro:route:setup': ({ route }) => {
					if (CONTENT_PAGES.includes(route.component)) route.prerender = prebuildPages;
				},
			},
		},
	],
	// The site doesn't use sessions; keep Cloudflare from creating storage for them.
	...(onCloudflare && { session: { driver: { entrypoint: 'unstorage/drivers/memory' } } }),
	// Code blocks in rich text show as plain text (see components/mdx/CodeBlock.astro).
	// Turning highlighting off, plus the alias below, keeps ~240 programming-language
	// grammars out of the server code, which must fit Cloudflare's 3 MB free limit.
	markdown: { syntaxHighlight: false },
	build: {
		// Inline the (~10 KiB) bundled CSS into a <style> in <head> instead of a
		// separate render-blocking <link>. Astro's default ('auto') only inlines
		// stylesheets under ~4 KiB, leaving ours blocking first paint on mobile.
		inlineStylesheets: 'always',
	},
	// Tina Cloud rewrites CMS image src to assets.tina.io; let Astro
	// fetch those URLs at build time so <Image> can transcode + resize them.
	image: {
		// Astro 6 responsive images: auto-emit srcset so the browser picks a
		// variant matched to the rendered box + DPR, not the full intrinsic size.
		layout: 'constrained',
		remotePatterns: [{ protocol: 'https', hostname: 'assets.tina.io' }],
	},
	vite: {
		plugins: [tailwindcss(), tinaAdminDevRedirect()],
		resolve: {
			alias: {
				'@astrojs/internal-helpers/shiki': fileURLToPath(new URL('./src/lib/no-shiki.js', import.meta.url)),
			},
		},
		// Bundle @tinacms/astro into the SSR build instead of resolving it
		// per-module on every cold request — otherwise each
		// `import TinaMarkdown from '@tinacms/astro/TinaMarkdown.astro'`
		// triggers a full Vite resolve + Astro-plugin compile of the
		// package's source `.astro` files on the first request.
		ssr: {
			noExternal: ['@tinacms/astro', '@tinacms/bridge'],
		},
		build: {
			rollupOptions: {
				onwarn(warning, warn) {
					if (warning.code === 'UNUSED_EXTERNAL_IMPORT' &&
						warning.exporter === 'tinacms/dist/client') {
						return;
					}
					warn(warning);
				}
			}
		}
	}
});

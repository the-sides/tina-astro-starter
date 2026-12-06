#!/usr/bin/env node
/**
 * `npm run build`: builds the site for production (Vercel and Cloudflare run this).
 *
 * - TinaCloud set up (PUBLIC_TINA_CLIENT_ID + TINA_TOKEN): builds with the editor
 *   at /admin connected to TinaCloud.
 * - Not set up yet (e.g. the very first deploy from a Deploy button, before a
 *   TinaCloud project exists for the repo): builds the site from the content
 *   files in the repo instead, so the deploy still works. Add the two values
 *   and redeploy to switch the editor on.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { hasTinaCloud } from './tina-cloud.mjs';

// Read a local .env file, if there is one (hosts set their variables directly).
if (existsSync('.env')) process.loadEnvFile('.env');

let args;
if (hasTinaCloud()) {
	args = ['build', '--content=local', '-c', 'astro build'];
} else {
	console.warn(
		'\n⚠  TinaCloud isn\'t set up (no PUBLIC_TINA_CLIENT_ID / TINA_TOKEN), so this build uses the\n' +
			'   content files in the repo and the online editor (/admin) won\'t work yet.\n' +
			'   See "Putting it online" in README.md to connect TinaCloud.\n',
	);
	args = ['build', '--local', '--skip-cloud-checks', '-c', 'astro build'];
}

const result = spawnSync('tinacms', args, { stdio: 'inherit', shell: process.platform === 'win32' });
process.exit(result.status ?? 1);

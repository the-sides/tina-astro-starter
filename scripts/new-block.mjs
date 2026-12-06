#!/usr/bin/env node
/**
 * Creates a new page block, ready to edit.
 *
 *   npm run new-block pricing
 *   npm run new-block "team members"
 *   npm run new-block               (asks you for a name)
 *
 * It makes src/components/blocks/<name>/ with two starter files and adds
 * the block to src/components/blocks/schemas.ts so Tina knows about it.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { styleText } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));
const blocksDir = join(root, 'src/components/blocks');
const listFile = join(blocksDir, 'schemas.ts');

// Show commands the way the user ran this one (npm / pnpm / bun / yarn).
const pm = (process.env.npm_config_user_agent ?? 'npm').split('/')[0];
const run = (script) => (pm === 'npm' ? `npm run ${script}` : `${pm} ${script}`);

function fail(message) {
	console.error(`\n${styleText('red', '✗')} ${message}\n`);
	process.exit(1);
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// --- 1. Get a name -----------------------------------------------------------

let input = process.argv.slice(2).join(' ').trim();
if (!input) {
	const rl = createInterface({ input: process.stdin, output: process.stdout });
	input = (await rl.question('What should the new block be called? (e.g. pricing, team members) ')).trim();
	rl.close();
}
if (!input) fail(`No name given. Try: ${run('new-block pricing')}`);

// "Team Members", "team-members", "teamMembers" → ["team", "members"]
const words = input
	.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
	.split(/[^A-Za-z0-9]+/)
	.filter(Boolean)
	.map((w) => w.toLowerCase());

if (words.length === 0 || !/^[a-z]/.test(words[0])) {
	fail(`"${input}" won't work as a block name. Start it with a letter, like "pricing" or "team members".`);
}

const name = words[0] + words.slice(1).map(cap).join(''); // teamMembers  (folder + Tina name)
const Name = cap(name); //                                   TeamMembers  (component file)
const label = words.map(cap).join(' '); //                   Team Members (shown to editors)

const reserved = new Set(('break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static implements interface package private protected public await').split(' '));
if (reserved.has(name)) {
	fail(`"${name}" is a reserved word in JavaScript, so it can't be a block name. Try something like "${name}Section".`);
}

const existing = readdirSync(blocksDir, { withFileTypes: true })
	.filter((d) => d.isDirectory())
	.map((d) => d.name);
const clash = existing.find((d) => d.toLowerCase() === name.toLowerCase());
if (clash) fail(`There's already a block called "${clash}" (src/components/blocks/${clash}/). Pick another name.`);

// --- 2. Add it to the block list (checked before any files are written) ------

let list = readFileSync(listFile, 'utf8');

const imports = [...list.matchAll(/^import .*;$/gm)];
const lastImport = imports.at(-1);
const array = list.match(/(export const blockSchemas[^=]*=\s*\[)([\s\S]*?)(\];)/);
if (!lastImport || !array) {
	fail(
		'Couldn\'t find the block list in src/components/blocks/schemas.ts, so nothing was created.\n' +
			'  It should have import lines and an `export const blockSchemas = [ ... ];` list.',
	);
}

const entries = array[2].split(',').map((s) => s.trim()).filter(Boolean);
entries.push(name);
const newArray = `${array[1]}\n${entries.map((e) => `\t${e},`).join('\n')}\n${array[3]}`;
list = list.replace(array[0], newArray);

const importEnd = lastImport.index + lastImport[0].length;
list = `${list.slice(0, importEnd)}\nimport ${name} from './${name}/schema';${list.slice(importEnd)}`;

// --- 3. Write the starter files ---------------------------------------------

const schema = `/**
 * The "${label}" block: the fields editors fill in, in Tina.
 *
 * Add a field here and save. It shows up in the editor straight away
 * (while \`${run('dev')}\` is running). Then use it in ./${Name}.astro as
 * \`data.<field name>\`.
 *
 * All field types (text, rich text, image, true/false, lists…):
 *   https://tina.io/docs/reference/types
 * Examples in this folder:
 *   stats/schema.ts  → a list of items
 *   split/schema.ts  → an image and rich text
 *   hero/schema.ts   → buttons, a dropdown, a true/false toggle
 */
import type { Template } from 'tinacms';

const schema: Template = {
	name: '${name}', // must match the folder name
	label: '${label}', // what editors see in the "add block" menu
	fields: [
		{ type: 'string', name: 'title', label: 'Title' },
		{ type: 'string', name: 'description', label: 'Description', ui: { component: 'textarea' } },
	],
	ui: {
		// What a brand-new ${label} block starts with when an editor adds one.
		defaultItem: {
			title: '${label}',
			description: 'Write something here.',
		},
	},
};

export default schema;
`;

const component = `---
/**
 * The "${label}" block: how it looks on the page.
 *
 * \`data\` holds whatever an editor typed into this block's fields.
 * The fields are listed in ./schema.ts. Add one there, then use it here
 * as \`data.<field name>\`.
 */
import { tinaField } from '@tinacms/astro/tina-field';
import Section from '../../ui/Section.astro';
import type { BlockOf } from '../../../lib/data';

interface Props { data: BlockOf<'${name}'> }

const { data } = Astro.props;
---
{/* data-tina-field lets editors click this text in the live preview to edit it. */}
<Section>
	<div class="mx-auto max-w-3xl space-y-4 text-center">
		<h2 data-tina-field={tinaField(data, 'title')} class="text-4xl font-medium">{data.title}</h2>
		<p data-tina-field={tinaField(data, 'description')} class="text-muted-foreground">{data.description}</p>
	</div>
</Section>
`;

const folder = join(blocksDir, name);
if (existsSync(folder)) fail(`src/components/blocks/${name}/ already exists.`);
mkdirSync(folder);
writeFileSync(join(folder, 'schema.ts'), schema);
writeFileSync(join(folder, `${Name}.astro`), component);
writeFileSync(listFile, list);

// --- 4. Tell the user what happened -----------------------------------------

const dir = `src/components/blocks/${name}/`;
console.log(`
${styleText('green', '✓')} Created the ${styleText('bold', `"${label}"`)} block

  ${dir}schema.ts${' '.repeat(Math.max(1, `${Name}.astro`.length - 'schema.ts'.length + 1))}${styleText('dim', '← the fields editors fill in')}
  ${dir}${Name}.astro ${styleText('dim', '← how it looks on the page')}
  ${styleText('dim', 'and added it to src/components/blocks/schemas.ts')}

${styleText('bold', 'Next:')}
  1. Run ${styleText('cyan', run('dev'))} ${styleText('dim', "(if it's already running, stop it with Ctrl+C and start it again)")}
  2. Open ${styleText('cyan', 'http://localhost:4321/admin')}, open a page, and add a "${label}" block
  3. Change the fields in ${styleText('cyan', 'schema.ts')} and the HTML in ${styleText('cyan', `${Name}.astro`)}
`);

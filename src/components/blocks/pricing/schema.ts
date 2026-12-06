/**
 * The "Pricing" block: the fields editors fill in, in Tina.
 *
 * Add a field here and save. It shows up in the editor straight away
 * (while `npm run dev` is running). Then use it in ./Pricing.astro as
 * `data.<field name>`.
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
	name: 'pricing', // must match the folder name
	label: 'Pricing', // what editors see in the "add block" menu
	fields: [
		{ type: 'string', name: 'title', label: 'Title' },
		{ type: 'string', name: 'description', label: 'Description', ui: { component: 'textarea' } },
		{
			type: 'object',
			name: 'tiers',
			label: 'Tiers',
			list: true, // ← this makes it a repeater: editors can add, remove, and drag to reorder
			ui: {
				// The name shown for each item in the editor's list (instead of "Item 1, Item 2…").
				itemProps: (tier) => ({ label: tier.title }),
				// What a new tier starts with when an editor clicks "+".
				defaultItem: { title: 'New tier', description: 'What this tier includes.' },
			},
			// The fields inside each tier:
			fields: [
				{ type: 'string', name: 'title', label: 'Title' },
				{ type: 'string', name: 'description', label: 'Description', ui: { component: 'textarea' } },
			],
		},
	],
	ui: {
		// What a brand-new Pricing block starts with when an editor adds one.
		defaultItem: {
			title: 'Pricing',
			description: 'Write something here.',
		},
	},
};

export default schema;

import type { Template } from 'tinacms';
import type { Action } from '../../lib/data';

export const heroBlockSchema: Template = {
	name: 'hero',
	label: 'Hero',
	fields: [
		{ type: 'string', label: 'Headline', name: 'headline' },
		{ type: 'string', label: 'Tagline', name: 'tagline' },
		{
			type: 'object', label: 'Actions', name: 'actions', list: true,
			ui: { defaultItem: { label: 'Get Started', type: 'button', link: '/' }, itemProps: (i: Action) => ({ label: i.label ?? '' }) },
			fields: [
				{ type: 'string', label: 'Label', name: 'label' },
				{ type: 'string', label: 'Type', name: 'type', options: [{ label: 'Button', value: 'button' }, { label: 'Link', value: 'link' }] },
				{ type: 'string', label: 'Icon (Tabler name)', name: 'icon' },
				{ type: 'string', label: 'Link', name: 'link' },
			],
		},
		{
			type: 'object', label: 'Image', name: 'image',
			fields: [
				{ name: 'src', label: 'Image Source', type: 'image' },
				{ name: 'alt', label: 'Alt Text', type: 'string' },
			],
		},
		{
			type: 'object', label: 'Video', name: 'video',
			description: 'Optional. Plays muted on a loop; the image above shows while it loads. Keep files small (under ~10 MB, MP4).',
			fields: [
				{ name: 'src', label: 'Video file', type: 'image', accept: 'video' },
				{ name: 'start', label: 'Start at (e.g. 0:30)', type: 'string' },
				{ name: 'soundPrompt', label: 'Ask visitors to turn on sound', type: 'boolean' },
				{
					name: 'placement', label: 'Placement', type: 'string',
					options: [
						{ label: 'In the circle (replaces the image)', value: 'circle' },
						{ label: 'Full background', value: 'background' },
					],
				},
			],
		},
		{ type: 'boolean', label: 'Show starfield', name: 'starfield' },
	],
	ui: {
		defaultItem: {
			tagline: "Here's some text above the other text",
			headline: 'Astro + TinaCMS, ready to ship',
			starfield: true,
		},
	},
};

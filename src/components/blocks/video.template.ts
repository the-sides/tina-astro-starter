import type { Template } from 'tinacms';

export const videoBlockSchema: Template = {
	name: 'video',
	label: 'Video',
	fields: [
		{ type: 'string', label: 'Url (YouTube/Vimeo embed or watch URL)', name: 'url' },
		{ type: 'string', label: 'Start at (e.g. 6:00)', name: 'start' },
		{ type: 'boolean', label: 'Auto Play (starts muted)', name: 'autoPlay' },
		{ type: 'boolean', label: 'Ask visitors to turn on sound (with Auto Play)', name: 'soundPrompt' },
		{ type: 'boolean', label: 'Loop', name: 'loop' },
	],
	ui: { defaultItem: { url: 'https://www.youtube.com/watch?v=j8egYW7Jpgk' } },
};

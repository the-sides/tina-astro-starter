/**
 * Every block editors can add to a page, in the order Tina lists them.
 *
 * `npm run new-block <name>` adds new blocks here for you.
 * To remove a block: delete its line here, then delete its folder.
 */
import type { Template } from 'tinacms';
import hero from './hero/schema';
import callout from './callout/schema';
import features from './features/schema';
import stats from './stats/schema';
import cta from './cta/schema';
import content from './content/schema';
import testimonial from './testimonial/schema';
import video from './video/schema';
import split from './split/schema';
import pricing from './pricing/schema';

export const blockSchemas: Template[] = [
	hero,
	callout,
	features,
	stats,
	cta,
	content,
	testimonial,
	video,
	split,
	pricing,
];

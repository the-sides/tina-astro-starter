/**
 * Per-collection data loaders + the data shapes they return.
 *
 * Loaders call the generated Tina client and pipe the result through
 * `requestWithMetadata()` so the editor overlay flows in when the page
 * renders inside the admin iframe and `tinaField()` has its metadata.
 *
 * Types below are pure derivations — no hand-written shapes. Each one is
 * either inferred from a loader's return type (`CmsConfig`/`CmsPage`) or `Extract`/index-accessed off those. The Tina collection
 * is the source of truth; regen with `tinacms dev` and everything
 * downstream updates.
 */
import type { TinaRichTextContent } from '@tinacms/astro';
import { requestWithMetadata } from '@tinacms/astro/data';
import client from '../../tina/__generated__/client';

export const getConfig = () =>
	requestWithMetadata(client.queries.config({ relativePath: 'config.json' }));

export const getPage = (slug: string) =>
	requestWithMetadata(client.queries.page({ relativePath: `${slug}.mdx` }), { priority: 'primary' });

export async function listPages() {
	const result = await client.queries.pageConnection();
	return (result.data.pageConnection.edges ?? [])
		.flatMap((edge) => (edge?.node ? [edge.node] : []));
}

export type CmsConfig = Awaited<ReturnType<typeof getConfig>>['data']['config'];
export type CmsPage = Awaited<ReturnType<typeof getPage>>['data']['page'];

export type PageBlock = NonNullable<NonNullable<CmsPage['blocks']>[number]>;
export type PageBlockTypename = PageBlock['__typename'];

/**
 * The data for one block, looked up by its name (the folder name in
 * `src/components/blocks/`). Use it in a block's component:
 *
 *     interface Props { data: BlockOf<'stats'> }
 *
 * Works for every block automatically — you never need to add anything
 * here when you make a new one.
 *
 * If Tina hasn't generated types for the block yet, the type checker's
 * error message shows the hint below instead of a confusing `never`.
 */
export type BlockOf<Name extends string> =
	[Extract<PageBlock, { __typename: `PageBlocks${Capitalize<Name>}` }>] extends [never]
		? { 'Tina has no types for this block yet: restart `npm run dev`, and check the folder name matches `name` in schema.ts': never }
		: Extract<PageBlock, { __typename: `PageBlocks${Capitalize<Name>}` }>;

export type CmsConfigNav = NonNullable<NonNullable<CmsConfig['nav']>[number]>;
export type CmsConfigContactLink = NonNullable<NonNullable<CmsConfig['contactLinks']>[number]>;
export type CmsConfigSeo = NonNullable<CmsConfig['seo']>;

export type Action = NonNullable<NonNullable<BlockOf<'hero'>['actions']>[number]>;
export type ImageField = NonNullable<BlockOf<'hero'>['image']>;

/** Tina rich-text bodies are typed as `any` in the generated client; this is what `<TinaMarkdown>` expects. */
export type RichText = TinaRichTextContent;

# Blocks

A **block** is one section of a page: a hero, a list of stats, a video.
Editors stack blocks to build pages in Tina (`/admin`).

Every block is a folder here with two files:

```
stats/
  schema.ts     ← the fields editors fill in (title, image, list of stats…)
  Stats.astro   ← how the block looks on the page
```

## Make a new block

```sh
npm run new-block pricing
```

That creates `pricing/schema.ts` and `pricing/Pricing.astro` and adds the
block to Tina. Then:

1. **Restart** `npm run dev` (stop it with Ctrl+C, then run it again).
2. Open <http://localhost:4321/admin>, open a page, and add your block.
3. Edit the two files:
   - Add a field in `schema.ts`. It appears in the editor once you save.
   - Show it in `Pricing.astro` with `{data.yourFieldName}`.

That's it. You don't need to touch any other file.

## Good to know

- **Folder name = block name.** The folder `pricing/` must match
  `name: 'pricing'` in its `schema.ts`, and the component must be called
  `Pricing.astro`. `npm run new-block` gets this right for you. If you get it
  wrong, the page shows a yellow box telling you what to fix (only while
  running `npm run dev`; visitors never see it).
- **Copy from existing blocks.** Need a list of items? Look at `stats/`.
  An image? `split/`. Buttons? `hero/` or `cta/`.
- **Field types** (text, rich text, image, true/false, lists…):
  <https://tina.io/docs/reference/types>
- **Click to edit.** Put `data-tina-field={tinaField(data, 'title')}` on an
  element and editors can click it in the live preview to jump to that field.
- **Red squiggles on `data.something`** usually mean Tina hasn't caught up
  with a change to `schema.ts`. Make sure `npm run dev` is running and saved
  the change (restart it if you just made the block).

## Remove a block

1. In Tina, remove the block from every page that uses it, **first**. If
   any page still uses a block that no longer exists, `npm run dev` won't
   start.
2. Delete its two lines (the `import` and the list entry) in `schemas.ts`.
3. Delete its folder.

## Files you don't need to edit

- `Blocks.astro`: draws a page's blocks in order. It finds every block
  folder on its own.
- `schemas.ts`: the list of blocks Tina offers. `npm run new-block` keeps it
  up to date. It also sets the order blocks appear in Tina's "add" menu, so
  edit it if you want to reorder them.

# Blocks

Everything you need to build sections for this website, in one place.

> [!TIP]
> **The short version.** To make a new block:
>
> ```sh
> npm run new-block faq
> ```
>
> 1. **Restart** `npm run dev`: press <kbd>Ctrl</kbd>+<kbd>C</kbd>, then run it again.
> 2. Edit **`faq/schema.ts`**: the form editors fill in.
> 3. Edit **`faq/Faq.astro`**: what it looks like on the page.
>
> That's the whole job. Everything below is detail for when you need it.

---

## Jump to

| I want to… | Read |
|---|---|
| Understand how this all fits together | [The big idea](#the-big-idea) |
| Build my first block, step by step | [Tutorial: build an FAQ block](#tutorial-build-an-faq-block) |
| Add a certain kind of field (image, list, dropdown, …) | [Field cookbook](#field-cookbook) |
| Stop my page crashing on empty fields | [Empty fields](#empty-fields-the-one-trap-everyone-hits) |
| Let editors click things on the page to edit them | [Click-to-edit](#click-to-edit) |
| Make it look good | [Styling](#styling) |
| Change a block that pages already use | [Changing a block that's already in use](#changing-a-block-thats-already-in-use) |
| Remove, rename or reorder blocks | [Managing blocks](#managing-blocks) |
| Know whether to restart `npm run dev` | [When to restart](#when-to-restart-npm-run-dev) |
| Fix something that broke | [Troubleshooting](#troubleshooting) |
| Look up a word | [Glossary](#glossary) |
| Know which files I should (and shouldn't) touch | [File map](#file-map) |

---

## The big idea

### A page is a stack of blocks

```
   Home page
 ┌─────────────────────────┐
 │  Hero                   │ ← a block
 ├─────────────────────────┤
 │  Features               │ ← a block
 ├─────────────────────────┤
 │  Pricing                │ ← a block
 ├─────────────────────────┤
 │  Call to action         │ ← a block
 └─────────────────────────┘
```

- **Editors** build pages in Tina (<http://localhost:4321/admin>): they add
  blocks, fill them in, and drag them into order. No code.
- **You** make the blocks they can choose from.

### A block is a folder with two files

```
pricing/
├── schema.ts       THE FORM  → which boxes editors fill in
└── Pricing.astro   THE LOOK  → the HTML that shows what they typed
```

### How the two files connect

```
  schema.ts                   Tina (/admin)                  src/content/page/home.mdx
  ─────────                   ─────────────                  ─────────────────────────
  "there's a box              The editor types               title: Our plans
   called title"      ──▶     "Our plans" in it      ──▶     (Tina saves it here)
                                                                       │
                                                                       ▼
  The web page                Pricing.astro                  data.title
  ────────────                ─────────────                  is "Our plans"
  <h2>Our plans</h2>   ◀──    <h2>{data.title}</h2>   ◀──
```

> [!IMPORTANT]
> **The one rule to remember:** every field `name` in `schema.ts`
> becomes `data.<that name>` in the `.astro` file.
>
> | In `schema.ts` you write… | In `Pricing.astro` you use… |
> |---|---|
> | `name: 'title'` | `data.title` |
> | `name: 'tiers'`, a list | `data.tiers`, an array you `.map()` over |
> | `name: 'price'` *inside* each tier | `tier.price`, inside the `.map()` |

### Names have to line up

The block's name, `pricing`, appears in four places. `npm run new-block`
gets all four right for you:

| Where | What it looks like |
|---|---|
| Folder | `src/components/blocks/pricing/` |
| `schema.ts` | `name: 'pricing'` |
| Component file | `Pricing.astro` (same name, first letter capital) |
| Component's props | `BlockOf<'pricing'>` |

---

## Tutorial: build an FAQ block

We'll build a "Frequently asked questions" section where editors can add as
many questions as they like. It takes about 10 minutes.

### Step 1: Create the block

```sh
npm run new-block faq
```

You'll see:

```
✓ Created the "Faq" block

  src/components/blocks/faq/schema.ts ← the fields editors fill in
  src/components/blocks/faq/Faq.astro ← how it looks on the page
  and added it to src/components/blocks/schemas.ts
```

- [ ] Done

### Step 2: Restart the dev server

In the terminal running `npm run dev`, press <kbd>Ctrl</kbd>+<kbd>C</kbd>, then:

```sh
npm run dev
```

**Why?** Tina only notices *new* files when it starts. You only have to do
this once per new block, not every time you save.

- [ ] Done

### Step 3: See it in the editor

1. Open <http://localhost:4321/admin>.
2. Click **Pages**, then a page (e.g. **home**).
3. In the sidebar, find **Page Sections** and click **+**.
4. Pick **Faq**.

A block with "Faq" and "Write something here." appears on the page. 🎉

- [ ] Done

### Step 4: Add the list of questions (the form)

Open `faq/schema.ts`. Replace the `fields: [ ... ]` part with this:

```ts
fields: [
	{ type: 'string', name: 'title', label: 'Title' },
	{
		type: 'object',     // each question is a little group of fields…
		list: true,         // …and there can be many of them (a "repeater")
		name: 'questions',
		label: 'Questions',
		ui: {
			// Show each question's text in the editor's list, not "Item 1, Item 2".
			itemProps: (item) => ({ label: item.question }),
			// What a new question starts as when the editor clicks "+".
			defaultItem: { question: 'A new question?', answer: 'The answer.' },
		},
		fields: [
			{ type: 'string', name: 'question', label: 'Question' },
			{ type: 'string', name: 'answer', label: 'Answer', ui: { component: 'textarea' } },
		],
	},
],
```

Now the file has **two** `defaultItem`s. Leave the one you just pasted
(inside Questions) alone. Change the **last** one in the file, under the
comment *"What a brand-new Faq block starts with"*, to:

```ts
defaultItem: {
	title: 'Frequently asked questions',
	questions: [{ question: 'Is it free?', answer: 'Yes!' }],
},
```

Save. Go back to the editor tab: the FAQ block now has a **Questions** list.

- [ ] Done

### Step 5: Show the questions on the page (the look)

Open `faq/Faq.astro` and replace **everything** with:

```astro
---
import { tinaField } from '@tinacms/astro/tina-field';
import Section from '../../ui/Section.astro';
import type { BlockOf } from '../../../lib/data';

interface Props { data: BlockOf<'faq'> }

const { data } = Astro.props;

// The editor's questions. "?? []" means "if there are none, use an empty list".
const questions = (data.questions ?? []).filter((q) => q !== null);
---
<Section>
	<div class="mx-auto max-w-2xl space-y-8">
		{data.title && (
			<h2 data-tina-field={tinaField(data, 'title')} class="text-center text-4xl font-medium">
				{data.title}
			</h2>
		)}

		<div class="divide-y rounded-xl border">
			{questions.map((q) => (
				<details data-tina-field={tinaField(q)} class="group p-5">
					<summary data-tina-field={tinaField(q, 'question')} class="cursor-pointer font-medium">
						{q.question}
					</summary>
					<p data-tina-field={tinaField(q, 'answer')} class="mt-3 text-muted-foreground">
						{q.answer}
					</p>
				</details>
			))}
		</div>
	</div>
</Section>
```

Save. The page updates by itself.

- [ ] Done

### Step 6: Try it out

- Add a question in the sidebar → it appears on the page as you type.
- Drag questions to reorder them.
- **Click a question on the page** → the sidebar jumps to it. (That's
  `data-tina-field`; see [Click-to-edit](#click-to-edit).)

- [ ] Done

### Step 7: Save your work

Tina writes your content into `src/content/page/<page>.mdx`. Commit it
along with the new block folder:

```sh
git add -A
git commit -m "Add FAQ block"
```

- [ ] Done. **You built a block.** 🧱

---

## Field cookbook

Copy-paste recipes. Each one shows what goes in **`schema.ts`** (inside
`fields: [ ... ]`) and what goes in **your `.astro` file**.

Every field needs:

- `type`: what kind of field it is (see the recipes below).
- `name`: how you refer to it in code (`data.<name>`). Letters, numbers
  and `_` only, no spaces or dashes. Use `camelCase`, like `buttonText`.
- `label`: what the editor sees. Anything you like.

> [!NOTE]
> Every recipe shows `data.something`. If the field lives **inside a list
> item**, use the item instead, e.g. `tier.something` inside
> `tiers.map((tier) => ...)`.

### Short text

```ts
{ type: 'string', name: 'title', label: 'Title' },
```
```astro
{data.title && <h2>{data.title}</h2>}
```

### Long text (multi-line box)

```ts
{ type: 'string', name: 'intro', label: 'Intro', ui: { component: 'textarea' } },
```
```astro
{data.intro && <p>{data.intro}</p>}
```

### Rich text (bold, links, bullet lists, headings)

```ts
{ type: 'rich-text', name: 'body', label: 'Body' },
```
```astro
---
import TinaMarkdown from '@tinacms/astro/TinaMarkdown.astro';
import { mdxComponents } from '../../mdx/components';
---
{data.body && (
	<div class="prose">
		<TinaMarkdown content={data.body} components={mdxComponents} />
	</div>
)}
```
Rich text is **not** a plain string, so you can't write `{data.body}`. Always
use `<TinaMarkdown>`. The `prose` class styles the headings and lists.
Real example: `content/Content.astro`.

### Number

```ts
{ type: 'number', name: 'price', label: 'Price (USD)' },
```
```astro
{data.price != null && <p>${data.price}/month</p>}
```
Use `!= null` rather than `&&` for numbers. Otherwise a price of `0` would be
hidden, because `0` counts as "false".

### On/off switch

```ts
{ type: 'boolean', name: 'highlighted', label: 'Highlight this section' },
```
```astro
---
import { cn } from '../../../lib/cn';
---
<div class={cn('rounded-xl p-6', data.highlighted && 'border-2 border-primary')}>
	…
</div>
```
`cn(...)` joins class names and skips the ones that are `false`.

### Dropdown (pick one option)

```ts
{
	type: 'string', name: 'align', label: 'Text alignment',
	options: [
		{ label: 'Left', value: 'left' },
		{ label: 'Centre', value: 'center' },
	],
},
```
```astro
<div class={data.align === 'center' ? 'text-center' : 'text-left'}>…</div>
```
`label` is what the editor sees; `value` is what your code gets. You can
also write `options: ['left', 'center']` if they should be the same.

### Date

```ts
{ type: 'datetime', name: 'eventDate', label: 'Event date' },
```
```astro
{data.eventDate && (
	<time datetime={data.eventDate}>
		{new Date(data.eventDate).toLocaleDateString('en-US', { dateStyle: 'long' })}
	</time>
)}
```
Tina saves dates as a long timestamp; `toLocaleDateString` turns it into
something readable like "December 6, 2026".

> [!WARNING]
> **Dates showing one day off?** That's time zones: midnight in one place is
> still yesterday somewhere else. Add `timeZone: 'UTC'` next to `dateStyle`
> and check again.

### Image

```ts
{ type: 'image', name: 'photo', label: 'Photo' },
{ type: 'string', name: 'photoAlt', label: 'Photo description (for screen readers)' },
```
```astro
{data.photo && <img src={data.photo} alt={data.photoAlt ?? ''} class="rounded-xl" />}
```
Editors upload images in Tina, which saves them in `public/`. The field holds
the image's address, e.g. `/llama.png`. Always add a description field
for `alt`, so people using screen readers know what's in the picture.
Real example: `split/Split.astro`.

### Icon

```ts
{ type: 'string', name: 'icon', label: 'Icon (Tabler name, e.g. "rocket")' },
```
```astro
---
import Icon from '../../ui/Icon.astro';
---
<Icon name={data.icon} class="size-6" />
```
Browse names at <https://tabler.io/icons>. Type just the name (`rocket`, not
`tabler:rocket`). If the field is empty, `<Icon>` shows nothing, so no check
is needed.

### Button / link

```ts
{
	type: 'object', name: 'button', label: 'Button',
	fields: [
		{ type: 'string', name: 'label', label: 'Text' },
		{ type: 'string', name: 'link', label: 'Link (e.g. /contact)' },
	],
},
```
```astro
---
import Button from '../../ui/Button.astro';
---
{data.button?.label && <Button href={data.button.link}>{data.button.label}</Button>}
```
`Button` comes in styles: `<Button variant="outline">`, `"ghost"`,
`"secondary"`, and sizes: `size="lg"`, `"sm"`.

### Group of fields (one of them)

An `object` *without* `list: true` is a box of related fields. The button
above is one. Use it to keep the editor's form tidy.

```astro
{data.button?.label}
```
Use `?.` (not `.`) to reach inside a group. If the group is empty, `?.` gives
`undefined` instead of crashing.

### Repeater (a list of items, each with its own fields)

`type: 'object'` **plus** `list: true`. This is how Pricing tiers, Stats and
FAQ questions work.

```ts
{
	type: 'object', list: true, name: 'tiers', label: 'Tiers',
	ui: {
		itemProps: (item) => ({ label: item.title }),          // name shown in the editor's list
		defaultItem: { title: 'New tier', price: 0 },           // what "+" adds
	},
	fields: [
		{ type: 'string', name: 'title', label: 'Title' },
		{ type: 'number', name: 'price', label: 'Price' },
	],
},
```
```astro
---
// at the top, under `const { data } = Astro.props;`
const tiers = (data.tiers ?? []).filter((tier) => tier !== null);
---
{tiers.map((tier) => (
	<div data-tina-field={tinaField(tier)}>
		<h3 data-tina-field={tinaField(tier, 'title')}>{tier.title}</h3>
		<p>${tier.price}</p>
	</div>
))}
```
The `(data.tiers ?? []).filter(...)` line gives you a clean list every
time, even when the editor hasn't added anything yet. Copy it as is.
Real examples: `stats/`, `features/`, `pricing/`.

> [!WARNING]
> Forgetting `list: true` is the classic mistake. Without it the editor
> gets **one** tier instead of a list, and `.map()` won't work on it.

### Simple list of text (bullet points)

```ts
{ type: 'string', list: true, name: 'perks', label: 'Perks' },
```
```astro
<ul>
	{(data.perks ?? []).map((perk) => <li>{perk}</li>)}
</ul>
```

### More field types

The full list, and every option each one has:
<https://tina.io/docs/reference/types>

---

## Empty fields: the one trap everyone hits

**Any field can be empty**, because the editor might not have filled it in
yet. Empty fields are `null` or `undefined`, and using them carelessly
crashes the page or shows blank boxes.

Four patterns cover almost every case:

| Situation | Pattern | Example |
|---|---|---|
| Only show something if it's filled in | `{x && ...}` | `{data.title && <h2>{data.title}</h2>}` |
| Use a fallback when it's empty | `x ?? 'fallback'` | `alt={data.photoAlt ?? ''}` |
| Reach inside a group | `x?.y` | `data.button?.label` |
| Loop over a list | `(x ?? []).filter(i => i !== null)` | see [Repeater](#repeater-a-list-of-items-each-with-its-own-fields) |

> [!TIP]
> Unsure? Test it the way editors will: add your block, then **leave every
> field blank**. If the page still loads, you've handled empty fields.

---

## Click-to-edit

`data-tina-field` is an attribute you put on HTML. When an editor clicks
that element in the preview, the sidebar jumps to the matching field.

```astro
<h2 data-tina-field={tinaField(data, 'title')}>{data.title}</h2>
```

| You're showing… | Use |
|---|---|
| A field of the block | `tinaField(data, 'title')` |
| A whole item in a list | `tinaField(item)` |
| A field inside a list item | `tinaField(item, 'title')` |

You need this at the top of the file (the starter already has it):

```ts
import { tinaField } from '@tinacms/astro/tina-field';
```

It's optional (the page works without it) but editors love it. The block
as a whole is already clickable. `Blocks.astro` handles that for you.

---

## Styling

This project uses **[Tailwind CSS](https://tailwindcss.com/docs)**: you
style things by adding classes like `text-4xl font-bold p-8` straight onto
the HTML. No separate CSS file is needed.

### Use the theme colours

These follow the site's colour theme, so your block matches the rest of the
site. Use them instead of fixed colours like `text-gray-500`:

| Class | For |
|---|---|
| `text-foreground` / `bg-background` | Normal text / page background |
| `text-muted-foreground` | Quieter text (descriptions, captions) |
| `bg-muted` | Subtle highlighted background |
| `bg-primary` + `text-primary-foreground` | The brand colour, and text on top of it |
| `bg-card` | Cards |
| `border` | A border in the theme's border colour |

### Ready-made pieces

Reuse these rather than building from scratch. Import them at the top of
your `.astro` file:

| Component | Import from your block | What it is |
|---|---|---|
| `Section` | `'../../ui/Section.astro'` | Page-width wrapper with spacing. **Wrap every block in it.** |
| `Button` | `'../../ui/Button.astro'` | Buttons and button-links. See [Button / link](#button--link). |
| `Icon` | `'../../ui/Icon.astro'` | Any [Tabler icon](https://tabler.io/icons) by name. |
| `Card`, `CardHeader`, `CardContent` | `'../../ui/Card.astro'` etc. | Boxed content. See `features/Features.astro`. |
| `Avatar` | `'../../ui/Avatar.astro'` | Round profile picture. See `testimonial/`. |
| `Starfield`, `Planet`, `OrbitRings`, `Aurora` | `'../../space/….astro'` | The space-theme decorations. See `hero/`, `stats/`, `cta/`. |

### Steal from existing blocks

The fastest way to learn is to open a block that looks like what you want
and copy bits of it:

| Looks like… | Look at |
|---|---|
| Big headline + buttons | `hero/` |
| Three columns of items | `features/`, `stats/` |
| Text next to an image | `split/` |
| Quotes from people | `testimonial/` |
| A banner with a button | `cta/` |
| A long article | `content/` |
| A list of cards from a repeater | `pricing/` |

---

## Changing a block that's already in use

Once pages use a block, its content is saved in `src/content/page/*.mdx`
files, using your field names. Some changes need those files updated too.

| Change | Safe? | What to do |
|---|---|---|
| **Add** a field | ✅ Always safe | Nothing. Old blocks just have it empty. |
| Change a `label` | ✅ Always safe | Nothing. Labels are only what editors see. |
| Change how it looks (`.astro`) | ✅ Always safe | Nothing. |
| **Remove** a field | ⚠️ Mostly safe | Old values stay in the `.mdx` files, unused. Delete them when convenient. |
| **Rename** a field | ⚠️ Content seems to vanish | The old content is still saved under the old name. Rename it in every `.mdx` file too (search the project for the old name). |
| **Change a field's type** | ❌ Can break `npm run dev` | Fix the saved content by hand to the new shape. Example below. |
| **Rename the block** | ❌ Lots of places | Avoid it. Change the `label` instead. See [Managing blocks](#managing-blocks). |

**Real example of changing a type:** Pricing's `tiers` started as a single
group, then got `list: true`. The saved content had to change from a single
item to a list, which in the `.mdx` file means adding a `-` and indenting:

```yaml
# Before (a single group)        # After (a list: note the "-")
tiers:                           tiers:
  title: Free                      - title: Free
  description: Basic plan            description: Basic plan
```

> [!TIP]
> Want editors to see a different name in the "add block" menu? Change
> `label` in `schema.ts`. That's always safe. Only the `name` is fragile.

---

## Managing blocks

### Remove a block

1. **First**, in Tina, remove the block from every page that uses it. If a
   page still uses a block that doesn't exist, `npm run dev` won't start.
   Not sure which pages use it? Search the project for `_template: faq`.
2. In `schemas.ts`, delete its two lines: the `import` and its entry in the list.
3. Delete its folder.
4. Restart `npm run dev`.

### Reorder the "add block" menu

The order in `schemas.ts` is the order editors see. Move the lines around.

### Show a picture in the "add block" menu

Put a screenshot in `public/blocks/` and point to it in `schema.ts`:

```ts
ui: {
	previewSrc: '/blocks/faq.png',
	defaultItem: { ... },
},
```

### Rename a block

This one is fiddly. Usually, just change its `label` instead. If you
really need to rename it, change all of these, then restart `npm run dev`:

- [ ] The folder name
- [ ] `name:` in `schema.ts`
- [ ] The component file name
- [ ] `BlockOf<'...'>` in the component
- [ ] Its `import` line and list entry in `schemas.ts`
- [ ] `_template: oldname` → `_template: newname` in every `src/content/page/*.mdx` file

---

## When to restart `npm run dev`

| You just… | Restart? |
|---|---|
| Ran `npm run new-block` | **Yes** |
| Edited a block's `.astro` file | No, the page refreshes by itself |
| Edited a block's `schema.ts` (the block existed before you started `npm run dev`) | No, Tina refreshes by itself |
| Edited `schemas.ts` (reordered, removed a block) | Not needed, but harmless |
| Renamed, moved or deleted files | **Yes** |
| Something seems stuck or out of date | **Yes.** It's free and fixes a lot. |

---

## Troubleshooting

| What you see | Why | Fix |
|---|---|---|
| A **yellow dashed box** on the page: *"The "faq" block has no component yet"* | The component file is missing or misnamed. | Make sure `faq/Faq.astro` exists, and that the folder name matches `name:` in `schema.ts`. |
| Red squiggle saying **"Tina has no types for this block yet"** | Tina hasn't seen your new block. | Restart `npm run dev`. If it persists, check the folder name matches `name:` in `schema.ts`. |
| Red squiggle: **"Property 'x' does not exist"** | `x` isn't a field in `schema.ts`, or Tina hasn't caught up. | Check the spelling against `name:` in `schema.ts` (capitals matter). Save `schema.ts`, and restart `npm run dev` if needed. |
| New field doesn't appear in the editor | Tina wasn't watching that file. | Restart `npm run dev`, then reload the editor. |
| Block isn't in the "add block" menu | It's not in `schemas.ts`, or Tina hasn't restarted. | Check `schemas.ts` has its `import` and list entry. Restart `npm run dev`. |
| `npm run dev` fails with **"Unable to seed"** or **"Unable to start dev server"** | A page's saved content doesn't match the blocks (a removed block, or a field whose type changed). | The file it names (`src/content/page/….mdx`) has the problem. See [Changing a block that's already in use](#changing-a-block-thats-already-in-use). |
| Content you typed "disappeared" after renaming a field | It's still saved under the old name. | Rename the field in the `.mdx` files too. |
| Page crashes: **"Cannot read properties of null"** | An empty field. | See [Empty fields](#empty-fields-the-one-trap-everyone-hits). |
| `.map is not a function` | The field isn't a list. | Add `list: true` to it in `schema.ts`, and fix any saved content ([example](#changing-a-block-thats-already-in-use)). |
| `npm run new-block` says the name won't work | Names must start with a letter, can't be JavaScript words like `class`, and can't already exist. | Pick another name. Spaces are fine: `npm run new-block "team members"`. |

Still stuck? Run `npx astro check`. It lists every type error in the
project with the file and line number.

---

## Cheat sheet

```
MAKE A BLOCK     npm run new-block <name>   → restart npm run dev
THE FORM         <name>/schema.ts           fields: [ { type, name, label } ]
THE LOOK         <name>/<Name>.astro        data.<field name>
A LIST           type: 'object', list: true
LOOP IT          (data.x ?? []).filter(i => i !== null).map(i => …)
MAYBE EMPTY      {data.x && …}    data.x ?? 'fallback'    data.group?.x
CLICK-TO-EDIT    data-tina-field={tinaField(data, 'x')}
RICH TEXT        <TinaMarkdown content={data.x} components={mdxComponents} />
RESTART WHEN     new block · renamed files · anything feels stuck
NEVER EDIT       Blocks.astro · tina/__generated__/
```

---

## Glossary

| Word | Means |
|---|---|
| **Block** | One section of a page (a hero, a pricing table, …). A folder in here. |
| **Tina / TinaCMS** | The editor at `/admin` where people change the site's content without code. |
| **Astro** | The tool that turns `.astro` files into the web pages visitors see. |
| **Schema** | The description of a block's form: which fields it has. `schema.ts`. |
| **Field** | One box in the form (a title, an image, a list…). |
| **Repeater** | A field editors can add many of. `list: true`. |
| **Component** | A reusable piece of HTML, an `.astro` file. |
| **Props** | The information handed to a component. Every block gets one prop: `data`. |
| **`data`** | Everything the editor typed into one block, e.g. `data.title`. |
| **`.mdx` file** | Where Tina saves a page's content (`src/content/page/`). Readable text, so you can fix it by hand. |
| **`_template`** | The line in an `.mdx` file that says which block a section uses, e.g. `_template: faq`. |
| **Types / type error** | Your editor checking your code knows what's in `data`. Red squiggles mean "this might be wrong". |
| **`null`** | "Empty". What an unfilled field contains. |
| **Tailwind** | Styling by adding classes like `p-4 text-xl` to HTML. |

---

## File map

```
src/components/blocks/
├── README.md          ← you are here
├── schemas.ts         ← the list of blocks. new-block edits it. Edit to reorder or remove.
├── Blocks.astro       ← draws each page's blocks in order. Don't edit.
├── hero/              ┐
│   ├── schema.ts      │  one folder per block.
│   └── Hero.astro     │  These are the files you work in.
├── pricing/           │
│   └── …              ┘
└── …

scripts/new-block.mjs     the `npm run new-block` command
src/lib/data.ts           where BlockOf<'name'> comes from. Don't edit for new blocks.
src/content/page/*.mdx    page content Tina saves. Commit it. Fix by hand if needed.
src/components/ui/        Section, Button, Icon, Card… reuse them.
tina/collections/page.ts  connects the block list to pages. Don't edit.
tina/__generated__/       made by Tina automatically. Never edit. Not committed.
```

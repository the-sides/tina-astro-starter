// An empty stand-in for Astro's code highlighter (see `markdown` and
// `vite.resolve.alias` in astro.config.mjs). Highlighting is turned off, so
// this is never called. It exists so the ~240 language grammars the real one
// imports stay out of the server code.
export function createShikiHighlighter() {
	throw new Error('Code highlighting is turned off in astro.config.mjs (markdown.syntaxHighlight).');
}
export function clearShikiHighlighterCache() {}

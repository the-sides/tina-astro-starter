/**
 * Is TinaCloud set up for this build?
 *
 * True when both PUBLIC_TINA_CLIENT_ID and TINA_TOKEN are set (and aren't the
 * `***` placeholders from .env.example). Used by `npm run build` and
 * astro.config.mjs to decide how to build.
 */
export function hasTinaCloud(env = process.env) {
	const isSet = (value) => Boolean(value) && !value.includes('***');
	return isSet(env.PUBLIC_TINA_CLIENT_ID) && isSet(env.TINA_TOKEN);
}

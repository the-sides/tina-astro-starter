/**
 * Parse an editor-entered start time into whole seconds.
 * Accepts "6:00", "1:02:03", "360" or "360s"; anything else is 0.
 */
export function parseStartTime(value?: string | null): number {
	const raw = (value ?? '').trim().replace(/s$/i, '');
	if (!raw) return 0;
	if (!/^\d+(:\d{1,2}){0,2}$/.test(raw)) return 0;
	return raw.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

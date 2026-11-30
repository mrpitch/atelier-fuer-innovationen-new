const relativeTimeFormat = new Intl.RelativeTimeFormat('de', { numeric: 'auto' })
const DAY_MS = 24 * 60 * 60 * 1000

// Elapsed time since a stored visit, by whole days ("heute", "gestern", "vor
// 3 Tagen" — the Rundgänge-Hub's own Lesezeichen note, issue #201). Bypasses
// the dictionary (dictionary.md): Intl.RelativeTimeFormat already carries
// German's day-count pluralisation and its "heute"/"gestern" wording, which a
// single interpolated template can't express for every count. `nowMs`
// defaults to the real time; a caller passes an explicit one for a
// deterministic test.
export function formatRelativeDays(fromMs: number, nowMs: number = Date.now()): string {
	const days = Math.round((nowMs - fromMs) / DAY_MS)
	return relativeTimeFormat.format(-days, 'day')
}

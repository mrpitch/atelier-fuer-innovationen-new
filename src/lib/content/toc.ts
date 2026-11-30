export interface TocEintrag {
	readonly id: string
	readonly title: string
}

// Markdown's ATX H2, "## Heading" at the start of a line — the only
// heading level an Aufsatz's own "Inhalt" rail lists (issue #183).
const HEADING_PATTERN = /^##[ \t]+(.+)$/gm

// A slug good enough for an in-page `#fragment` jump link, not a URL
// (ADR-0003 doesn't govern this): strips diacritics via NFKD rather than a
// German ae/oe/ue transliteration table, since nothing reads this id but
// the link right beside it.
function slugify(text: string): string {
	const slug = text
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
	return slug === '' ? 'abschnitt' : slug
}

// An Aufsatz's own table of contents (issue #183): one entry per H2 heading
// in its body, in document order — the same order the MDX body renders them
// in, which is what lets AufsatzDetail assign each rendered H2 the matching
// entry's `id` by position alone, rather than re-deriving a slug from the
// rendered heading's own children (inline markdown emphasis in a heading
// would otherwise have to match this function's plain-text slug exactly).
// Two headings slugging to the same text get distinct ids ("-2", "-3", …),
// the same disambiguation GitHub's own Markdown renderer uses.
export function extractToc(body: string): TocEintrag[] {
	const seen = new Map<string, number>()
	return [...body.matchAll(HEADING_PATTERN)].map(([, raw]) => {
		const title = raw.trim()
		const base = slugify(title)
		const count = seen.get(base) ?? 0
		seen.set(base, count + 1)
		return { id: count === 0 ? base : `${base}-${count + 1}`, title }
	})
}

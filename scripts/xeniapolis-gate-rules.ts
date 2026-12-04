// Pure rules for the Xeniapolis import's completion gate (issue #179): the
// approved mapping table and one loaded page go in, gate violations and
// placeholder findings come out. No file system access — xeniapolis-gate.mts
// does the reading and writing.

import type { BodyImage, ContentKind } from '../src/lib/content/index'
import { extractBodyImages, FRONTMATTER_SCHEMAS } from '../src/lib/content/index'
import type { Row as MappingRow } from './import-xeniapolis-mapping'

export type { MappingRow }

export interface MappingTable {
	readonly rows: readonly MappingRow[]
}

// A row the importer never found a rule for (#172) — the approved table must
// carry none.
export function unmappedRows(table: MappingTable): readonly MappingRow[] {
	return table.rows.filter((row) => row.status === 'unmapped')
}

// Dossier and Mosaik targets belong to a separate content-model epic (issue
// #190 and its own siblings) with their own pre-existing placeholder
// scaffolding, predating #170 and never written by any of its sub-issues
// (import-xeniapolis-mapping.ts's own MOSAIK_UNCLEAR note: "Kein Schritt von
// #170 deckt MOSAIK ab", the same reasoning covers Dossier) — so their
// presence in the content tree is out of this gate's scope: it only watches
// what #170's own sub-issues actually write. Mosaik covers its Bausteine by
// kind and its two Seiten, `bibliothek/mosaik-register` and
// `bibliothek/mosaik-literatur`, by ID: both are `seite` rows, so the kind
// alone can't tell them from a Seite #170 does write.
const OUT_OF_SCOPE_KINDS = new Set<ContentKind>(['dossier', 'mosaikBaustein'])
const OUT_OF_SCOPE_ID_PREFIX = 'bibliothek/mosaik-'

// A `deferred` or `excluded` row whose target page exists where #170's own
// sub-issues could have written it — `writtenIds` is every document ID the
// gate script's own fs walk found in the content tree.
export function deferredOrExcludedWritten(
	table: MappingTable,
	writtenIds: ReadonlySet<string>,
): readonly MappingRow[] {
	return table.rows.filter(
		(row) =>
			(row.status === 'deferred' || row.status === 'excluded') &&
			row.target !== null &&
			!OUT_OF_SCOPE_KINDS.has(row.target.kind) &&
			!row.target.id.startsWith(OUT_OF_SCOPE_ID_PREFIX) &&
			writtenIds.has(row.target.id),
	)
}

const PLACEHOLDER = 'Platzhalter'

// An image with no alt text at all. The epic leaves a missing alt text
// empty rather than scaffolding one, so an empty alt is its own finding,
// apart from a Platzhalter (placeholderAltTexts below).
export function missingAltTexts(images: readonly BodyImage[]): readonly string[] {
	return images.filter((image) => image.alt.trim() === '').map((image) => image.src)
}

// An image whose alt text is still the scaffolded Platzhalter value
// (`stadt/kontexte/index.mdx`'s own `Platzhalter-Alt-Text für…` convention).
export function placeholderAltTexts(images: readonly BodyImage[]): readonly string[] {
	return images.filter((image) => image.alt.includes(PLACEHOLDER)).map((image) => image.src)
}

function valueAt(data: unknown, keys: readonly PropertyKey[]): unknown {
	return keys.reduce<unknown>(
		(value, key) =>
			value !== null && typeof value === 'object'
				? (value as Record<PropertyKey, unknown>)[key]
				: undefined,
		data,
	)
}

function isEmpty(value: unknown): boolean {
	return (
		value === undefined ||
		value === null ||
		(typeof value === 'string' && value.trim() === '') ||
		(Array.isArray(value) && value.length === 0)
	)
}

// Every field the page's own content type requires (its frontmatter schema)
// that the page leaves empty or absent, as a dotted path. A Platzhalter value
// is not empty — placeholderFields reports that. Other schema violations
// (wrong type, a failed reference) belong to content:check, not this gate.
export function emptyRequiredFields(kind: ContentKind, frontmatter: unknown): readonly string[] {
	const result = FRONTMATTER_SCHEMAS[kind].safeParse(frontmatter)
	if (result.success) return []
	const paths = result.error.issues
		.filter((issue) => isEmpty(valueAt(frontmatter, issue.path)))
		.map((issue) =>
			issue.path.reduce<string>(
				(dotted, key) =>
					typeof key === 'number'
						? `${dotted}[${key}]`
						: dotted === ''
							? String(key)
							: `${dotted}.${String(key)}`,
				'',
			),
		)
	return [...new Set(paths)]
}

// Every frontmatter field still holding its scaffolded Platzhalter value, as
// a dotted path (`steckbrief.imStadtzentrum`) — the written-pages log's own
// "Missing fields" convention (xeniapolis-written-pages.md), made mechanical.
export function placeholderFields(frontmatter: unknown, prefix = ''): readonly string[] {
	if (typeof frontmatter === 'string') {
		return frontmatter.includes(PLACEHOLDER) ? [prefix] : []
	}
	if (Array.isArray(frontmatter)) {
		return frontmatter.flatMap((item, index) => placeholderFields(item, `${prefix}[${index}]`))
	}
	if (frontmatter !== null && typeof frontmatter === 'object') {
		return Object.entries(frontmatter).flatMap(([key, value]) =>
			placeholderFields(value, prefix === '' ? key : `${prefix}.${key}`),
		)
	}
	return []
}

// The body's own prose, with each image's own alt text (reported by
// missingAltTexts on its own) taken out first — so a placeholder alt text
// doesn't also count as a placeholder body.
function proseWithoutAltText(body: string, images: readonly BodyImage[]): string {
	return images.reduce((prose, image) => prose.replaceAll(`[${image.alt}]`, ''), body)
}

export interface PageFindings {
	readonly id: string
	readonly kind: ContentKind
	readonly draft: boolean
	// Required fields the page leaves empty or absent.
	readonly missingFields: readonly string[]
	// Fields (and `body`) still holding their scaffolded Platzhalter value.
	readonly placeholderFields: readonly string[]
	// Images with an empty alt text.
	readonly missingAltTexts: readonly string[]
	// Images whose alt text is a Platzhalter.
	readonly placeholderAltTexts: readonly string[]
}

// A page's empty or absent required fields, Platzhalter fields and body,
// missing alt texts and Platzhalter alt texts, or undefined once it holds
// none of them — the Gesamtreport lists only the former ("jeden Entwurf",
// #179).
export function findPageFindings(
	id: string,
	kind: ContentKind,
	frontmatter: unknown,
	body: string,
): PageFindings | undefined {
	const data =
		frontmatter !== null && typeof frontmatter === 'object'
			? (frontmatter as Record<string, unknown>)
			: {}
	const draft = data.draft === true

	const images = extractBodyImages(body)
	const bodyIsPlaceholder = proseWithoutAltText(body, images).includes(PLACEHOLDER)
	const findings: PageFindings = {
		id,
		kind,
		draft,
		missingFields: emptyRequiredFields(kind, frontmatter),
		placeholderFields: bodyIsPlaceholder
			? [...placeholderFields(frontmatter), 'body']
			: placeholderFields(frontmatter),
		missingAltTexts: missingAltTexts(images),
		placeholderAltTexts: placeholderAltTexts(images),
	}

	const hasFinding =
		findings.missingFields.length > 0 ||
		findings.placeholderFields.length > 0 ||
		findings.missingAltTexts.length > 0 ||
		findings.placeholderAltTexts.length > 0
	return hasFinding ? findings : undefined
}

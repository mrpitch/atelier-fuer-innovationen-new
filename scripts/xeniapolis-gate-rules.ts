// Pure rules for the Xeniapolis import's completion gate (issue #179): the
// approved mapping table and one loaded page go in, gate violations and
// placeholder findings come out. No file system access — xeniapolis-gate.mts
// does the reading and writing.

import type { BodyImage, ContentKind } from '../src/lib/content/index'
import { extractBodyImages } from '../src/lib/content/index'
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

// Dossier and Mosaik-Baustein targets belong to a separate content-model
// epic (issue #190 and its own siblings) with their own pre-existing
// placeholder scaffolding, predating #170 and never written by any of its
// sub-issues (import-xeniapolis-mapping.ts's own MOSAIK_UNCLEAR note: "Kein
// Schritt von #170 deckt MOSAIK ab", the same reasoning covers Dossier) — so
// their presence in the content tree is out of this gate's scope: it only
// watches the kinds #170's own sub-issues actually write.
const OUT_OF_SCOPE_KINDS = new Set<ContentKind>(['dossier', 'mosaikBaustein'])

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
			writtenIds.has(row.target.id),
	)
}

const PLACEHOLDER = 'Platzhalter'

// An image whose alt text is empty or still the scaffolded Platzhalter
// value (`stadt/kontexte/index.mdx`'s own `Platzhalter-Alt-Text für…`
// convention) has none worth reading.
export function missingAltTexts(images: readonly BodyImage[]): readonly string[] {
	return images
		.filter((image) => image.alt.trim() === '' || image.alt.includes(PLACEHOLDER))
		.map((image) => image.src)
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
	readonly missingFields: readonly string[]
	readonly missingAltTexts: readonly string[]
}

// A page's missing fields and missing alt texts, or undefined once it holds
// no Platzhalter signal at all — the Gesamtreport lists only the former
// ("jeden Entwurf", #179).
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
	const missingFields = placeholderFields(frontmatter)
	const bodyIsPlaceholder = proseWithoutAltText(body, images).includes(PLACEHOLDER)
	const fields = bodyIsPlaceholder ? [...missingFields, 'body'] : missingFields
	const missingAlt = missingAltTexts(images)

	if (fields.length === 0 && missingAlt.length === 0) return undefined
	return { id, kind, draft, missingFields: fields, missingAltTexts: missingAlt }
}

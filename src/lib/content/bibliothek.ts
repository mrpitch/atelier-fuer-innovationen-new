import { BIBLIOTHEK_SLUG_FIELD, ContentValidationError } from './errors'
import type { Loaded } from './loader'
import { documentFile } from './locations'
import type { Meta } from './order'
import { reconcileOrder } from './order'
import type { Aufsatz, BibliothekEintrag, Dossier, MosaikBaustein } from './types'

// The Bibliothek's own landing Seite (issue #190): `/bibliothek`, special-cased
// by the catch-all route for its own full-page layout (issue #182), the same
// way STADT_SEITE_ID and THEMEN_SEITE_ID are.
export const BIBLIOTHEK_SEITE_ID = 'bibliothek'

// Aufsatz, Dossier and Mosaik-Baustein all resolve to `/bibliothek/{slug}`
// (issue #190, ADR-0005): their folder subfolder (aufsaetze/, dossiers/,
// mosaik-bausteine/) only disambiguates the type on disk, not in the URL, so
// two of them sharing a slug would resolve to the same page — checked once,
// across all three published lists together, after each resolves its own
// URL.
export function assertUniqueBibliothekSlugs(
	documents: readonly { readonly id: string; readonly url: string }[],
): void {
	const idByUrl = new Map<string, string>()
	for (const document of documents) {
		const existing = idByUrl.get(document.url)
		if (existing) {
			throw new ContentValidationError(
				documentFile(document.id),
				BIBLIOTHEK_SLUG_FIELD,
				`shares its Bibliothek slug with ${documentFile(existing)}: ${document.url}`,
			)
		}
		idByUrl.set(document.url, document.id)
	}
}

type BibliothekOrderEntry =
	| { readonly id: string; readonly kind: 'aufsatz' }
	| { readonly id: string; readonly kind: 'dossier' }
	| { readonly id: string; readonly kind: 'mosaikBaustein' }

// The Bibliothek's curated order (bibliothek/meta.json, issue #182) across
// all three kinds together — Aufsätze, Dossiers and Mosaik-Bausteine
// interleaved in one list, the shape `reconcileOrder` (order.ts) already
// enforces for the Viertel: every raw loaded document, Drafts included, is
// listed exactly once. Without a meta.json (loadOptionalOrder's `meta`
// `undefined`, every fixture that predates this issue), the natural order
// is Aufsätze, then Dossiers, then Mosaik-Bausteine, each in `loadDocuments`'
// own alphabetical-by-path order — the same natural-key fallback a Seite
// folder without its own meta.json gets from Navigation.
function orderEntries(
	meta: Meta | undefined,
	aufsaetze: readonly Loaded<'aufsatz'>[],
	dossiers: readonly Loaded<'dossier'>[],
	mosaikBausteine: readonly Loaded<'mosaikBaustein'>[],
): readonly BibliothekOrderEntry[] {
	const combined: BibliothekOrderEntry[] = [
		...aufsaetze.map((document) => ({ id: document.id, kind: 'aufsatz' as const })),
		...dossiers.map((document) => ({ id: document.id, kind: 'dossier' as const })),
		...mosaikBausteine.map((document) => ({ id: document.id, kind: 'mosaikBaustein' as const })),
	]
	return meta ? reconcileOrder(meta, combined, 'Bibliothek') : combined
}

// The Bibliothek-Liste's rows (issue #182): `orderEntries`' combined order,
// cut down to the published documents (a Draft's ID isn't in the resolved
// maps below, the same visibility rule every other list follows) and
// numbered 1..n over what remains, so a production list has no gaps where a
// Draft was ordered in.
export function orderBibliothekEintraege(
	meta: Meta | undefined,
	loadedAufsaetze: readonly Loaded<'aufsatz'>[],
	loadedDossiers: readonly Loaded<'dossier'>[],
	loadedMosaikBausteine: readonly Loaded<'mosaikBaustein'>[],
	aufsaetze: readonly Aufsatz[],
	dossiers: readonly Dossier[],
	mosaikBausteine: readonly MosaikBaustein[],
): BibliothekEintrag[] {
	const aufsatzById = new Map(aufsaetze.map((document) => [document.id, document]))
	const dossierById = new Map(dossiers.map((document) => [document.id, document]))
	const mosaikBausteinById = new Map(mosaikBausteine.map((document) => [document.id, document]))

	const result: BibliothekEintrag[] = []
	for (const entry of orderEntries(meta, loadedAufsaetze, loadedDossiers, loadedMosaikBausteine)) {
		if (entry.kind === 'aufsatz') {
			const document = aufsatzById.get(entry.id)
			if (document) result.push({ nummer: result.length + 1, kind: 'aufsatz', document })
		} else if (entry.kind === 'dossier') {
			const document = dossierById.get(entry.id)
			if (document) result.push({ nummer: result.length + 1, kind: 'dossier', document })
		} else {
			const document = mosaikBausteinById.get(entry.id)
			if (document) result.push({ nummer: result.length + 1, kind: 'mosaikBaustein', document })
		}
	}
	return result
}

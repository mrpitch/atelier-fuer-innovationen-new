import { BIBLIOTHEK_SLUG_FIELD, ContentValidationError } from './errors'
import { documentFile } from './locations'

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

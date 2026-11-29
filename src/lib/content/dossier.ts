import type { Loaded } from './loader'
import { resolveReference } from './references'
import type { Dossier, Visibility } from './types'
import { bibliothekUrl } from './urls'

const INHALT_FIELD = 'inhalt'

// Resolves every Dossier's `inhalt` (issue #190, ADR-0005): each listed ID is
// checked against the actual Ereignis, the same way a Themen-Ort's
// `weiterfuehrendIds` checks each of its IDs — a missing or Draft target
// fails the build. Its Umfang line is `inhalt.length`, computed here, never
// written in frontmatter.
export function resolveDossiers(
	documents: readonly Loaded<'dossier'>[],
	ereignisse: readonly Loaded<'ereignis'>[],
	isVisible: Visibility,
): Dossier[] {
	return documents
		.map((document) => {
			for (const id of document.inhalt) {
				resolveReference(document, INHALT_FIELD, id, ereignisse, isVisible)
			}
			return document
		})
		.filter(isVisible)
		.map(({ file: _file, ...document }) => ({
			...document,
			url: bibliothekUrl(document.id),
			umfang: document.inhalt.length,
		}))
}

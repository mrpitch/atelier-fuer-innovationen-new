import type { Loaded } from './loader'
import { resolveReference } from './references'
import type { Ereignis, Visibility } from './types'
import { chronikUrl } from './urls'

const THEMA_ID_FIELD = 'themaId'

// Resolves every Ereignis's optional `themaId` (issue #190, ADR-0005),
// checked against the actual Thema the same way a Rundgang's `themaId` is,
// and its URL — the Chronik area's own URL plus its own folder slug.
export function resolveEreignisse(
	documents: readonly Loaded<'ereignis'>[],
	themen: readonly Loaded<'thema'>[],
	isVisible: Visibility,
): Ereignis[] {
	return documents
		.map((document) => {
			if (document.themaId !== undefined) {
				resolveReference(document, THEMA_ID_FIELD, document.themaId, themen, isVisible)
			}
			return document
		})
		.filter(isVisible)
		.map(({ file: _file, ...document }) => ({ ...document, url: chronikUrl(document.id) }))
}

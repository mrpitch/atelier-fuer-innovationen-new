import type { Loaded } from './loader'
import type { Ereignis, Visibility } from './types'
import { chronikUrl } from './urls'

// Resolves every Ereignis (issue #190, ADR-0005): no references of its own,
// so only visibility and its URL — the Chronik area's own URL plus its own
// folder slug — are left to compute.
export function resolveEreignisse(
	documents: readonly Loaded<'ereignis'>[],
	isVisible: Visibility,
): Ereignis[] {
	return documents
		.filter(isVisible)
		.map(({ file: _file, ...document }) => ({ ...document, url: chronikUrl(document.id) }))
}

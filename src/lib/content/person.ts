import type { Loaded } from './loader'
import type { Person, Visibility } from './types'
import { mitwirkendeUrl } from './urls'

// Resolves every Person's URL — the Mitwirkende area's own URL plus its own
// folder slug. A Person has no references, so a Draft is the only thing left
// out.
export function resolvePersonen(
	documents: readonly Loaded<'person'>[],
	isVisible: Visibility,
): Person[] {
	return documents
		.filter(isVisible)
		.map(({ file: _file, ...document }) => ({ ...document, url: mitwirkendeUrl(document.id) }))
}

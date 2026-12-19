import { PARENT_FIELD } from './errors'
import type { Loaded } from './loader'
import type { Meta } from './order'
import { reconcileOrder } from './order'
import { assertNotDraft } from './references'
import type { Dossier, DossierEintrag, Visibility } from './types'
import { dossierEintragUrl } from './urls'

// Orders one Dossier's Dossier-Einträge (issue #230), the same shape
// station.ts's orderStationen orders a Rundgang's Stationen, except the
// order is optional: strict against every Eintrag, Drafts included, when
// the Dossier sets its own meta.json; the loader's own read order otherwise
// — the same optional fallback the Dossier's own order already makes
// (dossier.ts), since a Dossier's Einträge stay just as small and curated.
// `dossier` is the resolved Dossier, undefined while it is a Draft in a
// production graph; as with Station, a published Eintrag inside a Draft
// Dossier fails. Numbering starts at 1, the Eintrag's own "Reihenfolge",
// never written in frontmatter.
export function orderDossierEintraege(
	dossierDocument: Pick<Loaded<'dossier'>, 'id' | 'draft'>,
	dossier: Pick<Dossier, 'id' | 'url'> | undefined,
	meta: Meta | undefined,
	documents: readonly Loaded<'dossierEintrag'>[],
	isVisible: Visibility,
): DossierEintrag[] {
	const ordered = meta ? reconcileOrder(meta, documents, 'Dossier-Eintrag') : documents
	for (const document of ordered) {
		assertNotDraft(document, PARENT_FIELD, dossierDocument, isVisible)
	}
	if (!dossier) return []

	return ordered.filter(isVisible).map(({ file: _file, ...document }, index) => {
		const number = index + 1
		return {
			...document,
			dossierId: dossier.id,
			url: dossierEintragUrl(dossier.url, number),
			number,
		}
	})
}

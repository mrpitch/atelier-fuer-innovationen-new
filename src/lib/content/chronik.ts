import type { Loaded } from './loader'
import { shortTitleOrTitle } from './presentation'
import { resolveReference } from './references'
import type { ChronikEintrag, ChronikTimelineItem, Ereignis, Visibility } from './types'

const EINTRAEGE_FIELD = 'eintraege'

// The Chronik area's own landing Seite (issue #190), the one Seite whose
// `eintraege` the checks and timeline below actually read — any other Seite
// simply has none, the same split other Seite-only fields make.
export const CHRONIK_SEITE_ID = 'chronik'

// Validates every Seite's optional `eintraege` (issue #190): each entry's
// `dossierId`, when set, is checked against the actual Dossier, Drafts
// included, the same generic resolver a frontmatter reference field uses — a
// published Seite naming a missing or Draft Dossier fails. The schema can't
// single out the Chronik Seite by its frontmatter alone (content-layer.md),
// so this checks whichever Seite sets the field, like every such check here.
export function validateChronikEintraege(
	seiten: readonly Loaded<'seite'>[],
	dossiers: readonly Loaded<'dossier'>[],
	isVisible: Visibility,
): void {
	for (const seite of seiten) {
		for (const eintrag of seite.eintraege ?? []) {
			if (eintrag.dossierId !== undefined) {
				resolveReference(seite, EINTRAEGE_FIELD, eintrag.dossierId, dossiers, isVisible)
			}
		}
	}
}

// The Chronik's merged timeline (issue #190): every Ereignis and every
// Chronik-Eintrag of the Chronik Seite's own `eintraege`, together in `jahr`
// order — an Ereignis keeps its own URL, since it has a page; a
// Chronik-Eintrag has none, since it is text only, and its label is its own
// `titel`, not its body `text`, the same way an Ereignis's label is its
// title rather than its body. Ties keep an Ereignis before an Eintrag, the
// order the two lists already come in.
export function buildChronikTimeline(
	ereignisse: readonly Ereignis[],
	eintraege: readonly ChronikEintrag[],
): ChronikTimelineItem[] {
	const items: ChronikTimelineItem[] = [
		...ereignisse.map((ereignis) => ({
			jahr: ereignis.jahr,
			label: shortTitleOrTitle(ereignis),
			url: ereignis.url,
		})),
		...eintraege.map((eintrag) => ({ jahr: eintrag.jahr, label: eintrag.titel })),
	]
	return items.sort((a, b) => a.jahr - b.jahr)
}

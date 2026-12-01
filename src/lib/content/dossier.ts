import { t } from '@/lib/dictionary'

import type { Loaded } from './loader'
import type { Meta } from './order'
import { reconcileOrder } from './order'
import { resolveReference } from './references'
import type { Dossier, DossierInhaltEintrag, Visibility } from './types'
import { bibliothekUrl } from './urls'

const EREIGNIS_ID_FIELD = 'ereignisId'
const VIERTEL_ID_FIELD = 'viertelId'

// A Dossier's Umfang line (issue #190, the epic's Implementation
// Decisions): its `inhalt` entries counted by their own `typ`, in the order
// each `typ` first appears ("6 Originalseiten · 2 Presseartikel"), with the
// total of every entry's optional `minuten` appended as the Dauer ("ca. 20
// Min.") when at least one entry sets it. Computed here, never written in
// frontmatter.
function computeUmfang(inhalt: readonly DossierInhaltEintrag[]): string {
	const counts: { typ: string; anzahl: number }[] = []
	for (const eintrag of inhalt) {
		const existing = counts.find((count) => count.typ === eintrag.typ)
		if (existing) existing.anzahl += 1
		else counts.push({ typ: eintrag.typ, anzahl: 1 })
	}
	const teile = counts.map((count) =>
		t('dossier.umfang.anzahl', { anzahl: count.anzahl, typ: count.typ }),
	)
	const minutenGesamt = inhalt.reduce((sum, eintrag) => sum + (eintrag.minuten ?? 0), 0)
	if (minutenGesamt > 0) teile.push(t('dossier.umfang.dauer', { minuten: minutenGesamt }))
	return teile.length === 0
		? ''
		: teile.reduce((links, rechts) => t('dossier.umfang.join', { links, rechts }))
}

// Resolves every Dossier's optional `ereignisId` and `viertelId` (issue
// #190, ADR-0005), each checked against the actual Ereignis and Viertel the
// same way a single reference field is — a missing or Draft target fails
// the build. Its Umfang line is computed from `inhalt`, never written in
// frontmatter. `meta`, when editors set a bibliothek/dossiers/meta.json,
// reconciles the order strictly (Drafts included) the same way the Viertel
// order does; `undefined` keeps the loader's own read order instead (issue
// #184: Dossier content is small and curated enough that this one order file
// is optional, unlike the Viertel's). Either way, `number` is the 1-based
// position among the published Dossiers that remain after Drafts are left
// out, never frontmatter.
export function resolveDossiers(
	meta: Meta | undefined,
	documents: readonly Loaded<'dossier'>[],
	ereignisse: readonly Loaded<'ereignis'>[],
	viertel: readonly Loaded<'viertel'>[],
	isVisible: Visibility,
): Dossier[] {
	const ordered = meta ? reconcileOrder(meta, documents, 'Dossier') : documents
	return ordered
		.map((document) => {
			if (document.ereignisId !== undefined) {
				resolveReference(document, EREIGNIS_ID_FIELD, document.ereignisId, ereignisse, isVisible)
			}
			if (document.viertelId !== undefined) {
				resolveReference(document, VIERTEL_ID_FIELD, document.viertelId, viertel, isVisible)
			}
			return document
		})
		.filter(isVisible)
		.map(({ file: _file, ...document }, index) => ({
			...document,
			url: bibliothekUrl(document.id),
			umfang: computeUmfang(document.inhalt),
			number: index + 1,
		}))
}

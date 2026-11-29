import type { Loaded } from './loader'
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
	const teile = counts.map((count) => `${count.anzahl} ${count.typ}`)
	const minutenGesamt = inhalt.reduce((sum, eintrag) => sum + (eintrag.minuten ?? 0), 0)
	if (minutenGesamt > 0) teile.push(`ca. ${minutenGesamt} Min.`)
	return teile.join(' · ')
}

// Resolves every Dossier's optional `ereignisId` and `viertelId` (issue
// #190, ADR-0005), each checked against the actual Ereignis and Viertel the
// same way a single reference field is — a missing or Draft target fails
// the build. Its Umfang line is computed from `inhalt`, never written in
// frontmatter.
export function resolveDossiers(
	documents: readonly Loaded<'dossier'>[],
	ereignisse: readonly Loaded<'ereignis'>[],
	viertel: readonly Loaded<'viertel'>[],
	isVisible: Visibility,
): Dossier[] {
	return documents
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
		.map(({ file: _file, ...document }) => ({
			...document,
			url: bibliothekUrl(document.id),
			umfang: computeUmfang(document.inhalt),
		}))
}

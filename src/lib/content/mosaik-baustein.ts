import type { Loaded } from './loader'
import { resolveReference } from './references'
import type { Abschnitt, Kapitel, MosaikBaustein, Visibility } from './types'
import { bibliothekUrl } from './urls'

const ABSCHNITT_IDS_FIELD = 'abschnittIds'

// Resolves every Mosaik-Baustein's `abschnittIds` (issue #190, ADR-0005) and
// derives its label and Viertel from its first named Abschnitt's own
// Kapitel: that Kapitel's own number and Viertel become the Mosaik-Baustein's
// — the spec names no restriction to one Kapitel (the epic's Implementation
// Decisions only say the label and Viertel "are derived from its
// Abschnitte"), so a Baustein naming Abschnitte of more than one Kapitel
// still resolves, from its first one. The label joins that Kapitel's number
// with the position of every named Abschnitt that belongs to it, ascending
// ("4_3", or "4_3_5" for two such Abschnitte at positions 3 and 5) — the
// same digits an Abschnitt's own `number` uses, with "_" instead of "." so
// the two are never confused. An Abschnitt of a different Kapitel (when
// the Baustein spans more than one) contributes nothing to the digits,
// since its position is only meaningful within its own Kapitel — mixing it
// into another Kapitel's label would misread as belonging there.
//
// `allAbschnitte` is checked against for the reference, Drafts included, the
// same split Kapitel's own `resolveKapitel` makes for `allViertel`;
// `abschnitte` and `kapitel` are the already-resolved, published ones the
// label and `viertelId` come from.
export function resolveMosaikBausteine(
	documents: readonly Loaded<'mosaikBaustein'>[],
	allAbschnitte: readonly Loaded<'abschnitt'>[],
	abschnitte: readonly Abschnitt[],
	kapitel: readonly Kapitel[],
	isVisible: Visibility,
): MosaikBaustein[] {
	const abschnittById = new Map(abschnitte.map((item) => [item.id, item]))
	const kapitelById = new Map(kapitel.map((item) => [item.id, item]))

	return documents
		.map((document) => {
			for (const id of document.abschnittIds) {
				resolveReference(document, ABSCHNITT_IDS_FIELD, id, allAbschnitte, isVisible)
			}
			return document
		})
		.filter(isVisible)
		.map(({ file: _file, ...document }) => {
			// Can't actually miss: the reference check above already failed a
			// published Mosaik-Baustein naming a Draft Abschnitt, and abschnitt.ts
			// itself already fails a published Abschnitt inside a Draft Kapitel —
			// so any ID that passed both is in `abschnitte`. The same kind of
			// provably-unreachable lookup graph.ts's getViertelOfKapitel guards.
			const resolvedAbschnitte = document.abschnittIds.map((id) => {
				const abschnitt = abschnittById.get(id)
				if (!abschnitt)
					throw new Error(`Mosaik-Baustein ${document.id} names a hidden Abschnitt: ${id}`)
				return abschnitt
			})
			const [first] = resolvedAbschnitte
			const kapitelOfBaustein = kapitelById.get(first.kapitelId)
			if (!kapitelOfBaustein) {
				throw new Error(
					`Mosaik-Baustein ${document.id} names an unknown Kapitel: ${first.kapitelId}`,
				)
			}
			const positions = resolvedAbschnitte
				.filter((abschnitt) => abschnitt.kapitelId === first.kapitelId)
				.map((abschnitt) => abschnitt.position)
				.sort((a, b) => a - b)

			return {
				...document,
				url: bibliothekUrl(document.id),
				label: `${kapitelOfBaustein.number}_${positions.join('_')}`,
				viertelId: kapitelOfBaustein.viertelId,
			}
		})
}

import { ContentValidationError } from './errors'
import type { Loaded } from './loader'
import { resolveReference } from './references'
import type { Abschnitt, Kapitel, MosaikBaustein, Visibility } from './types'
import { bibliothekUrl } from './urls'

const ABSCHNITT_IDS_FIELD = 'abschnittIds'

// Resolves every Mosaik-Baustein's `abschnittIds` (issue #190, ADR-0005) and
// derives its label and Viertel from them: every Abschnitt it names must
// belong to the same Kapitel, since that Kapitel's own number and Viertel
// become the Mosaik-Baustein's — a Baustein spanning two Kapitel would have
// no single Viertel to derive, so it fails instead of picking one
// arbitrarily. The label joins the Kapitel's number with every named
// Abschnitt's own position, ascending ("4_3", or "4_3_5" for two Abschnitte
// at positions 3 and 5 of Kapitel 4) — the same digits an Abschnitt's own
// `number` uses, with "_" instead of "." so the two are never confused.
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
		.map(({ file, ...document }) => {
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
			const [first, ...rest] = resolvedAbschnitte
			if (rest.some((abschnitt) => abschnitt.kapitelId !== first.kapitelId)) {
				throw new ContentValidationError(
					file,
					ABSCHNITT_IDS_FIELD,
					'names Abschnitte of more than one Kapitel; a Mosaik-Baustein has one Viertel',
				)
			}
			const kapitelOfBaustein = kapitelById.get(first.kapitelId)
			if (!kapitelOfBaustein) {
				throw new Error(
					`Mosaik-Baustein ${document.id} names an unknown Kapitel: ${first.kapitelId}`,
				)
			}
			const positions = resolvedAbschnitte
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

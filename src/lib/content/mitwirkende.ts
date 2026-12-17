import type { Aufsatz } from './types'

// The Mitwirkende Seite (issue #221): the credits page of everyone who worked
// on the project.
export const MITWIRKENDE_SEITE_ID = 'mitwirkende'

// The Viertel whose Aufsätze are the people.
const MITWIRKENDE_VIERTEL_ID = 'stadt/wertschoepfung'

export type MitwirkendeGruppe = 'team' | 'partner'

export interface Mitwirkende {
	readonly id: string
	readonly name: string
	readonly aufgabe: string
	readonly gruppe: MitwirkendeGruppe
	readonly url: string
}

// "Mitwirkender Dr. Helmut Volkmann: Initiator von Xenia." or "Partner X, Ort:
// Zeichnungen." — the description of an Aufsatz about a person. Anything else
// in the Viertel (Projektgeschichte, Forschungsarbeit) is not a person.
const PERSON_DESCRIPTION = /^(Mitwirkende[r]?|Partner)\s+.+?:\s+(.+?)\.?$/

function toMitwirkende(aufsatz: Aufsatz): Mitwirkende | undefined {
	const match = PERSON_DESCRIPTION.exec(aufsatz.description)
	if (!match) return undefined
	return {
		id: aufsatz.id,
		name: aufsatz.title,
		aufgabe: match[2],
		gruppe: match[1] === 'Partner' ? 'partner' : 'team',
		url: aufsatz.url,
	}
}

// Every person of the Viertel Wertschöpfung, sorted by name, derived from the
// Aufsätze' own descriptions, never listed by hand.
export function mitwirkende(aufsaetze: readonly Aufsatz[]): Mitwirkende[] {
	return aufsaetze
		.filter((aufsatz) => aufsatz.viertelId === MITWIRKENDE_VIERTEL_ID)
		.map(toMitwirkende)
		.filter((person): person is Mitwirkende => person !== undefined)
		.sort((a, b) => a.name.localeCompare(b.name, 'de'))
}

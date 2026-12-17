import type { Person } from './types'

// The Mitwirkende Seite (issue #221): the credits page of everyone who worked
// on the project. Its Personen are the documents under mitwirkende/<slug>/.
export const MITWIRKENDE_SEITE_ID = 'mitwirkende'

// The credits order: by name, German collation.
export function sortPersonen(personen: readonly Person[]): Person[] {
	return [...personen].sort((a, b) => a.title.localeCompare(b.title, 'de'))
}

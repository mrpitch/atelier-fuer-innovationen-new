import type { Abschnitt, Station, Viertel } from '@/lib/content'

import type { ReadingStatus, ReadingStorage } from './types'
import { isGelesen } from './visits'

// A Kapitel or Rundgang's status, from whether each of its children has been
// opened: "offen" while none has, "gelesen" once every one has, "aktuell"
// for everything in between. A childless Kapitel or Rundgang (not expected
// in practice — the content graph requires at least one Station per
// Rundgang) reads as "offen", the same as any other unopened page.
function statusFromChildren(visited: readonly boolean[]): ReadingStatus {
	if (visited.length > 0 && visited.every(Boolean)) return 'gelesen'
	return visited.some(Boolean) ? 'aktuell' : 'offen'
}

// A Station's own status: "gelesen" once its page has been opened, "offen"
// otherwise. It has no children, so it is never "aktuell".
export function stationStatus(storage: ReadingStorage, station: Station): ReadingStatus {
	return isGelesen(storage, station.id) ? 'gelesen' : 'offen'
}

// A Viertel's own status, the same way as a Station's: it is its own page,
// not an aggregate of its Kapitel, Stationen or Aufsätze.
export function viertelStatus(storage: ReadingStorage, viertel: Viertel): ReadingStatus {
	return isGelesen(storage, viertel.id) ? 'gelesen' : 'offen'
}

// A Kapitel's status, from its Abschnitte: gelesen only once every one has
// been opened. Takes each Abschnitt's id, not the Kapitel and a ContentGraph
// to look them up with — a ContentGraph is server-only and can't cross into
// a Client Component, where this runs against the real `localStorage`,
// while a plain list of ids is just data (a real Abschnitt satisfies this
// too, so a caller already holding the full objects passes them as they are).
export function kapitelStatus(
	storage: ReadingStorage,
	abschnitte: readonly Pick<Abschnitt, 'id'>[],
): ReadingStatus {
	return statusFromChildren(abschnitte.map((abschnitt) => isGelesen(storage, abschnitt.id)))
}

// A Rundgang's status, from its Stationen: gelesen only once every one has
// been opened. Takes the Stationen themselves, for the same reason
// `kapitelStatus` takes Abschnitte instead of a Kapitel and a ContentGraph.
export function rundgangStatus(
	storage: ReadingStorage,
	stationen: readonly Station[],
): ReadingStatus {
	return statusFromChildren(stationen.map((station) => isGelesen(storage, station.id)))
}

import type { Abschnitt, Kapitel, Station, Viertel } from '@/lib/content'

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

// A Station's nav status (issue #196: Stopp, Routen-Stopp, the Weg-Leiste's
// Rundgang mode and the Stationsnavigation): "aktuell" for the Station whose
// own page this is, stationStatus's own "gelesen"/"offen" for every other
// one. "aktuell" is a navigation fact — this Stopp points at the page
// you're on — not a reading-state fact on its own, but every nav component
// needs the same override, so it lives here once instead of each inlining
// it.
export function stationNavStatus(
	storage: ReadingStorage,
	station: Station,
	currentId?: string,
): ReadingStatus {
	if (station.id === currentId) return 'aktuell'
	return stationStatus(storage, station)
}

// The same, for every Station of a route at once — the Stationsnavigation's
// and the Weg-Leiste's Rundgang mode's own shape, keyed by Station ID.
// `currentId` is omitted on a Rundgang-Übersicht, which tracks no current
// position: every Station then reads "gelesen" or "offen" alone.
export function stationNavStatuses(
	storage: ReadingStorage,
	stationen: readonly Station[],
	currentId?: string,
): Record<string, ReadingStatus> {
	return Object.fromEntries(
		stationen.map((station) => [station.id, stationNavStatus(storage, station, currentId)]),
	)
}

// How many of a route's Stationen the reader has gelesen, current excluded —
// the Fortschritt's own fill count (issue #196), not the current Station's
// position: a reader who skipped ahead or hasn't opened every prior Station
// yet fills fewer segments than their position would suggest.
export function gelesenStationCount(
	storage: ReadingStorage,
	stationen: readonly Station[],
	excludeId?: string,
): number {
	return stationen.filter(
		(station) => station.id !== excludeId && stationStatus(storage, station) === 'gelesen',
	).length
}

// How many of a Themen-Weg's Kapitel the reader has gelesen, the Lesen
// Gangart-Karte's own Fortschritt fill (issue #198) — the same "current
// excluded" shape as gelesenStationCount, but counting each Kapitel's own
// page visit directly (isGelesen), not kapitelStatus's Abschnitte-based
// roll-up: this is the Themen-Weg's own Lesezeichen (themenWegLesezeichen,
// lesezeichen.ts), which moves on opening the Kapitel page itself, not on
// finishing every Abschnitt in it.
export function gelesenKapitelCount(
	storage: ReadingStorage,
	kapitel: readonly Kapitel[],
	excludeId?: string,
): number {
	return kapitel.filter((item) => item.id !== excludeId && isGelesen(storage, item.id)).length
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

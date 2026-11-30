import type { Station } from '@/lib/content'

import { readVisits, writeVisits } from './store'
import type { ReadingStorage } from './types'

// Resets one Rundgang: removes the visit record of each of its Stationen,
// which is also what clears its Lesezeichen (lesezeichen.ts derives that
// from the same records, never stores it separately). Every other page's
// record is untouched, since Gelesen is global per page — a Station this
// Rundgang happens to share with no other Rundgang or Themen-Weg (content
// IDs are unique per type) is cleared here and nowhere else; a Kapitel a
// Themen-Weg Lesezeichen might point at is never touched by resetting a
// Rundgang. Takes the Stationen themselves rather than the Rundgang and a
// ContentGraph to look them up with — a ContentGraph is server-only and
// can't cross into a Client Component, where this runs against the real
// `localStorage`, while a plain list of Stationen is just data.
export function resetRundgang(storage: ReadingStorage, stationen: readonly Station[]): void {
	const stationIds = new Set(stationen.map((station) => station.id))
	const remaining = new Map([...readVisits(storage)].filter(([pageId]) => !stationIds.has(pageId)))
	writeVisits(storage, remaining)
}

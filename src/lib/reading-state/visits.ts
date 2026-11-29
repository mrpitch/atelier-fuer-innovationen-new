import { readVisits, writeVisits } from './store'
import type { ReadingStorage } from './types'

// Records that a page was opened just now (glossary: Gelesen — opening is
// the only test). Opening the same page again keeps it gelesen and moves
// its place in time, which is what a Lesezeichen (lesezeichen.ts) reads.
export function recordVisit(storage: ReadingStorage, pageId: string): void {
	const visits = readVisits(storage)
	writeVisits(storage, new Map(visits).set(pageId, Date.now()))
}

// Whether a page has ever been opened on this device.
export function isGelesen(storage: ReadingStorage, pageId: string): boolean {
	return readVisits(storage).has(pageId)
}

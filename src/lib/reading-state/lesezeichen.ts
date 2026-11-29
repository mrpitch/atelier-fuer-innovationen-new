import type { Kapitel, Station } from '@/lib/content'

import { readVisits } from './store'
import type { ReadingStorage } from './types'

interface Identified {
	readonly id: string
}

// The most recently opened of the given pages, or undefined before any of
// them has been opened.
function mostRecentlyVisited<T extends Identified>(
	visits: ReadonlyMap<string, number>,
	pages: readonly T[],
): T | undefined {
	let latest: T | undefined
	let latestTime = -Infinity
	for (const page of pages) {
		const time = visits.get(page.id)
		if (time !== undefined && time > latestTime) {
			latest = page
			latestTime = time
		}
	}
	return latest
}

// A Rundgang's Lesezeichen: its most recently opened Station, or undefined
// before any Station of it has been opened. Takes the Stationen themselves
// rather than the Rundgang and a ContentGraph to look them up with — a
// ContentGraph is server-only and can't cross into a Client Component,
// where this runs against the real `localStorage`, while a plain list of
// Stationen is just data.
export function rundgangLesezeichen(
	storage: ReadingStorage,
	stationen: readonly Station[],
): Station | undefined {
	return mostRecentlyVisited(readVisits(storage), stationen)
}

// The Themen-Weg's Lesezeichen: the most recently opened Kapitel of the
// Leitthema, across every Viertel, or undefined before any Kapitel has been
// opened. There is one Themen-Weg on the whole site, so this takes no Thema
// of its own to scope by — only every Kapitel there is, for the same reason
// `rundgangLesezeichen` takes Stationen instead of a Rundgang and a
// ContentGraph.
export function themenWegLesezeichen(
	storage: ReadingStorage,
	kapitel: readonly Kapitel[],
): Kapitel | undefined {
	return mostRecentlyVisited(readVisits(storage), kapitel)
}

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

// The Station right after a Rundgang's own Lesezeichen, in route order —
// where "Fortsetzen bei Station n" (the Rundgang-Übersicht's own hero CTA)
// and "Weiter bei Station n" (the Weg-Leiste's own Hinweis) resume reading
// (issue #200). Undefined before any Station has been opened (no
// Lesezeichen to resume from) or once the Lesezeichen is already the
// route's own last Station (nothing left to resume to).
export function rundgangFortsetzenStation(
	storage: ReadingStorage,
	stationen: readonly Station[],
): Station | undefined {
	const lesezeichen = rundgangLesezeichen(storage, stationen)
	if (!lesezeichen) return undefined
	const index = stationen.findIndex((station) => station.id === lesezeichen.id)
	return stationen[index + 1]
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

// The Kapitel right after the Themen-Weg's own Lesezeichen, in number order
// — where the Startseite's "Willkommen zurück" Lesezeichen (issue #202,
// "Weiterlesen") resumes reading, the same "resume past the bookmark, don't
// reopen it" shape as `rundgangFortsetzenStation`. Undefined before any
// Kapitel has been opened or once the Lesezeichen is already the last one.
export function themenWegFortsetzenKapitel(
	storage: ReadingStorage,
	kapitel: readonly Kapitel[],
): Kapitel | undefined {
	const lesezeichen = themenWegLesezeichen(storage, kapitel)
	if (!lesezeichen) return undefined
	const index = kapitel.findIndex((item) => item.id === lesezeichen.id)
	return kapitel[index + 1]
}

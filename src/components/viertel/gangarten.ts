import type { GangartKarteLink, GangartKarteProps } from '@/components/ui/gangart-karte'
import type { ContentGraph, Kapitel, Ort, Station, Viertel } from '@/lib/content'
import { shortTitleOrTitle } from '@/lib/content'
import { t } from '@/lib/dictionary'

type NumberedKey = 'ort.station' | 'ort.kapitel'

// "Station n · <title>" or "Kapitel n · <title>" (issue #248's `ort.*`
// namespace): the Stadtplan Übersicht table's cell wording
// (stadt-tabelle-rows.ts) and a Gangart-Karte's title and previous/next
// neighbour links read the same two keys, since both name an Ort's position
// the same way — `numberedLink` below adds the `href` for the link case.
function numberedLabel(key: NumberedKey, number: number, title: string): string {
	return t(key, { number, title })
}

function numberedLink(
	key: NumberedKey,
	number: number,
	title: string,
	href: string,
): GangartKarteLink {
	return { label: numberedLabel(key, number, title), href }
}

// The Viertel or Zentrum name a Station stands at: "Station n · <Viertel>"
// (issue #97's own acceptance criteria) names the place, read from the Ort,
// not the Station's own title: placeholder Stationen carry the Ort's title
// today, but a Station's title is its own and may differ later. A Station
// without an Ort (issue #116) falls back to its own
// title, since there is no place to name — this only shows up here as a
// previous/next neighbour on the one Rundgang with a Schauen Gangart, which
// is never such a Station in the placeholder content.
function ortLabel(graph: ContentGraph, station: Station): string {
	if (station.ortId === undefined) return shortTitleOrTitle(station)
	const ort = graph.getOrt(station.ortId)
	return ort ? shortTitleOrTitle(ort) : station.ortId
}

function stationLink(
	graph: ContentGraph,
	station: Station | undefined,
): GangartKarteLink | undefined {
	return (
		station && numberedLink('ort.station', station.number, ortLabel(graph, station), station.url)
	)
}

function kapitelLink(kapitel: Kapitel | undefined): GangartKarteLink | undefined {
	return (
		kapitel && numberedLink('ort.kapitel', kapitel.number, shortTitleOrTitle(kapitel), kapitel.url)
	)
}

// The Schauen Gangart-Karte for a Viertel or the Zentrum (issues #97, #98):
// its Station on its own Schauen Rundgang (graph.getSchauenGangart, issue
// #95), with the Rundgang's previous and next Station. Undefined when no
// Rundgang visits this Ort — the card its page then leaves out.
function buildSchauenGangart(graph: ContentGraph, ort: Ort): GangartKarteProps | undefined {
	const gangart = graph.getSchauenGangart(ort.id)
	if (!gangart) return undefined
	const { station, rundgang } = gangart

	const stationen = graph.getStationenByRundgang(rundgang.id)
	const index = stationen.findIndex((item) => item.id === station.id)
	const erste = stationen[0]

	return {
		badge: t('wege.schauenBadge', { title: rundgang.title }),
		title: numberedLabel('ort.station', station.number, shortTitleOrTitle(ort)),
		primary: {
			label: t('wege.schauenAnsehen', { number: station.number }),
			href: station.url,
		},
		secondary: {
			label: t('wege.schauenVonVorn', { number: erste.number }),
			href: erste.url,
		},
		previous: stationLink(graph, stationen[index - 1]),
		next: stationLink(graph, stationen[index + 1]),
	}
}

// The Lesen Gangart-Karte for a Viertel (issue #97): its Kapitel in the
// Leitthema (ADR-0003, "Kapitel n = Viertel n", graph.getLesenGangart), with
// the previous and next Kapitel in number order. Undefined when the Viertel
// has no Kapitel, or the graph has no Leitthema to link "Alle n Kapitel" to.
function buildLesenGangart(graph: ContentGraph, viertel: Viertel): GangartKarteProps | undefined {
	const gangart = graph.getLesenGangart(viertel.id)
	if (!gangart) return undefined
	const { kapitel, leitthema } = gangart

	const index = graph.kapitel.findIndex((item) => item.id === kapitel.id)

	return {
		badge: t('wege.lesenBadge', { title: leitthema.title }),
		title: numberedLabel('ort.kapitel', kapitel.number, shortTitleOrTitle(kapitel)),
		primary: {
			label: t('viertel.heroKapitelAction', { number: kapitel.number }),
			href: kapitel.url,
		},
		secondary: {
			label: t('wege.lesenAlle', { count: graph.kapitel.length }),
			href: leitthema.url,
		},
		previous: kapitelLink(graph.kapitel[index - 1]),
		next: kapitelLink(graph.kapitel[index + 1]),
	}
}

export { buildLesenGangart, buildSchauenGangart, numberedLabel }

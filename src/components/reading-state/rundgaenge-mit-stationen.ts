import { resolveOrt } from '@/components/rundgang/gangarten'
import type { ContentGraph, Rundgang, Station } from '@/lib/content'

// One Rundgang and its own Stationen, resolved once server-side
// (rundgaenge-hub.tsx, start-hub.tsx) and shared by every reading-state
// wrapper that needs to look across every Rundgang at once
// (RundgaengeLesezeichenStatus, RundgaengeSchritteStatus,
// StartWiederkehrStatus) instead of each declaring its own copy of this
// shape.
interface RundgangMitStationen {
	rundgang: Rundgang
	stationen: readonly Station[]
}

// Every Rundgang with its own Stationen, in `graph.rundgaenge` order — the
// server-only resolution every caller above needs once. Not safe to import
// from a 'use client' file (a ContentGraph can't cross that boundary,
// static-export.md): only Server Components call this; a caller's own
// Client Component receives the result as a prop instead.
function resolveRundgaengeMitStationen(graph: ContentGraph): RundgangMitStationen[] {
	return graph.rundgaenge.map((rundgang) => ({
		rundgang,
		stationen: graph.getStationenByRundgang(rundgang.id),
	}))
}

// An Ort's title per Station it stands at, keyed by Station ID — resolved
// once alongside `resolveRundgaengeMitStationen`, for a Lesezeichen status
// wrapper that names the Station's own Ort (RundgaengeLesezeichenStatus,
// StartWiederkehrStatus). A Station standing at no Ort has no entry.
function resolveOrtTitelByStationId(
	graph: ContentGraph,
	rundgaenge: readonly RundgangMitStationen[],
): Record<string, string> {
	return Object.fromEntries(
		rundgaenge.flatMap(({ stationen }) =>
			stationen.flatMap((station) => {
				const ort = resolveOrt(graph, station.ortId)
				return ort ? [[station.id, ort.title]] : []
			}),
		),
	)
}

export { resolveOrtTitelByStationId, resolveRundgaengeMitStationen, type RundgangMitStationen }

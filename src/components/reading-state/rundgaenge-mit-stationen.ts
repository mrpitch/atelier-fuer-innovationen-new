import type { Rundgang, Station } from '@/lib/content'

// One Rundgang and its own Stationen, resolved once server-side
// (rundgaenge-hub.tsx) and shared by every Rundgänge-Hub reading-state
// wrapper that needs to look across every Rundgang at once
// (RundgaengeLesezeichenStatus, RundgaengeSchritteStatus) instead of each
// declaring its own copy of this shape.
interface RundgangMitStationen {
	rundgang: Rundgang
	stationen: readonly Station[]
}

export type { RundgangMitStationen }

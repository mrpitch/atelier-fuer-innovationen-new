'use client'

import { StationenListe, type StationenRowStatus } from '@/components/rundgang/stationen-liste'
import type { Rundgang, Station } from '@/lib/content'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import {
	isGelesen,
	rundgangFortsetzenStation,
	rundgangLesezeichen,
} from '@/lib/reading-state'

interface StationenListeStatusProps {
	rundgang: Rundgang
	stationen: readonly Station[]
}

// "Stationen im Detail", with each row's live status (Figma T05 "begonnen",
// 36594:10769, issue #200): read from the reader's stored visits on the
// client, after hydration. Undefined on the server-rendered Erstbesuch
// markup, where every row is plain — a true first-time reader's own state,
// so hydrating into it never changes what they see.
function StationenListeStatus({ rundgang, stationen }: StationenListeStatusProps) {
	const status = useStorageSync<Record<string, StationenRowStatus> | undefined>(
		() => {
			const storage = window.localStorage
			const lesezeichen = rundgangLesezeichen(storage, stationen)
			if (!lesezeichen) return undefined
			const weiter = rundgangFortsetzenStation(storage, stationen)

			return Object.fromEntries(
				stationen.flatMap((station): [string, StationenRowStatus][] => {
					if (station.id === lesezeichen.id) return [[station.id, 'zuletzt']]
					if (station.id === weiter?.id) return [[station.id, 'weiter']]
					if (isGelesen(storage, station.id)) return [[station.id, 'besucht']]
					return []
				}),
			)
		},
		undefined,
		[stationen],
	)

	return <StationenListe rundgang={rundgang} stationen={stationen} status={status} />
}

export { StationenListeStatus }

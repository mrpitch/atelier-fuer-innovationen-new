'use client'

import type { StoppStatus } from '@/components/navigation/stopp'
import { WegLeiste } from '@/components/navigation/weg-leiste'
import type { Rundgang, Station } from '@/lib/content'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { stationNavStatuses } from '@/lib/reading-state'

interface WegLeisteStatusProps {
	rundgang: Rundgang
	stationen: readonly Station[]
	hinweis?: string
	className?: string
}

// The Weg-Leiste's Rundgang mode, with live "gelesen"/"offen" statuses
// (issue #196): read from the reader's stored visits on the client, after
// hydration. Undefined on the server-rendered Erstbesuch markup, where every
// Stopp defaults to "offen" — a true first-time reader's own state, so
// hydrating into it never changes what they see. Never "aktuell": a
// Rundgang-Übersicht tracks no current position (weg-leiste.tsx).
function WegLeisteStatus({ rundgang, stationen, hinweis, className }: WegLeisteStatusProps) {
	const statuses = useStorageSync<Record<string, StoppStatus> | undefined>(
		() => stationNavStatuses(window.localStorage, stationen),
		undefined,
		[stationen],
	)

	return (
		<WegLeiste
			mode="rundgang"
			rundgang={rundgang}
			stationen={stationen}
			hinweis={hinweis}
			statuses={statuses}
			className={className}
		/>
	)
}

export { WegLeisteStatus }

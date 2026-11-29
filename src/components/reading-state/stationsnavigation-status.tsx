'use client'

import { Stationsnavigation } from '@/components/navigation/stationsnavigation'
import type { StoppStatus } from '@/components/navigation/stopp'
import type { Rundgang, Station } from '@/lib/content'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { stationNavStatuses } from '@/lib/reading-state'

interface StationsnavigationStatusProps {
	rundgang: Rundgang
	stationen: readonly Station[]
	current: Station
	className?: string
}

// Stationsnavigation's live statuses (issue #196): read from the reader's
// stored visits on the client, after hydration. Undefined on the
// server-rendered Erstbesuch markup, where Stationsnavigation's own default
// (only the current Station "aktuell", every other one "offen") already
// matches a true first-time reader's stored visits, so hydrating into it
// never changes what they see.
function StationsnavigationStatus({
	rundgang,
	stationen,
	current,
	className,
}: StationsnavigationStatusProps) {
	const statuses = useStorageSync<Record<string, StoppStatus> | undefined>(
		() => stationNavStatuses(window.localStorage, stationen, current.id),
		undefined,
		[stationen, current.id],
	)

	return (
		<Stationsnavigation
			rundgang={rundgang}
			stationen={stationen}
			current={current}
			statuses={statuses}
			className={className}
		/>
	)
}

export { StationsnavigationStatus }

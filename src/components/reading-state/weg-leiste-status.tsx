'use client'

import type { StoppStatus } from '@/components/navigation/stopp'
import { WegLeiste } from '@/components/navigation/weg-leiste'
import type { Rundgang, Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { rundgangFortsetzenStation, stationNavStatuses } from '@/lib/reading-state'

interface WegLeisteStatusProps {
	rundgang: Rundgang
	stationen: readonly Station[]
	className?: string
}

interface WegLeisteSync {
	statuses: Record<string, StoppStatus>
	hinweis: string | undefined
}

// The Weg-Leiste's Rundgang mode, with live "gelesen"/"offen" statuses and a
// "Weiter bei Station n" Hinweis (issue #196, issue #200): read from the
// reader's stored visits on the client, after hydration. Undefined on the
// server-rendered Erstbesuch markup, where every Stopp defaults to "offen"
// and the Hinweis is unset — a true first-time reader's own state, so
// hydrating into it never changes what they see. Never "aktuell": a
// Rundgang-Übersicht tracks no current position (weg-leiste.tsx). One
// useStorageSync call, not two, so the component keeps the single
// useState/useEffect pair every other reading-state wrapper's own test mock
// relies on (testing-conventions.md).
function WegLeisteStatus({ rundgang, stationen, className }: WegLeisteStatusProps) {
	const sync = useStorageSync<WegLeisteSync | undefined>(
		() => {
			const next = rundgangFortsetzenStation(window.localStorage, stationen)
			return {
				statuses: stationNavStatuses(window.localStorage, stationen),
				hinweis: next ? t('rundgang.weiterBeiStation', { number: next.number }) : undefined,
			}
		},
		undefined,
		[stationen],
	)

	return (
		<WegLeiste
			mode="rundgang"
			rundgang={rundgang}
			stationen={stationen}
			hinweis={sync?.hinweis}
			statuses={sync?.statuses}
			className={className}
		/>
	)
}

export { WegLeisteStatus }

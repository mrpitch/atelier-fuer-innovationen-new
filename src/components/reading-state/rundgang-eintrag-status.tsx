'use client'

import Link from 'next/link'
import type * as React from 'react'

import type { StoppStatus } from '@/components/navigation/stopp'
import { RundgangEintrag } from '@/components/rundgang/rundgang-eintrag'
import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/components/ui/icons'
import type { Rundgang, Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import {
	rundgangFortsetzenStation,
	rundgangLesezeichen,
	stationNavStatuses,
} from '@/lib/reading-state'

import { RundgangBadgeStatus } from './rundgang-badge-status'

interface RundgangEintragStatusProps extends React.ComponentProps<'article'> {
	rundgang: Rundgang
	stationen: readonly Station[]
}

// The Lesezeichen's own derived state: the Station right after it to
// "Fortsetzen" to (undefined once the Rundgang is already fully gelesen),
// and every Stopp's real status, keyed by Station ID.
interface LesezeichenState {
	next: Station | undefined
	statuses: Record<string, StoppStatus>
}

// The Rundgänge-Hub's own Rundgang-Eintrag, with the reader's real state
// (Figma T07 "begonnen" 36600:12281, issue #201): read from stored visits
// only after hydration — a true first-time reader's own state, so hydrating
// into it never changes what they see. The "Begonnen · n/N" Badge is
// RundgangBadgeStatus itself, reused as-is (rundgang-badge-status.tsx); this
// wrapper's own computation only decides the "Fortsetzen bei Station n"
// action and each Stopp's real status, with the Lesezeichen itself as
// "aktuell" — the Hub's own route row tracks no current position of its own
// to exclude, unlike a Station page's Stationsnavigation (status.ts).
function RundgangEintragStatus({ rundgang, stationen, ...props }: RundgangEintragStatusProps) {
	// 420px: the Rundgang-Eintrag's own Kopf column (Figma 36625:9280) —
	// `firstStation.lastNumber`, not `rundgang.stationenCount`, the same
	// total RundgangBadgeStatus and RundgangFortschrittHinweisStatus already
	// use (issue #200): a Rundgang whose Stationen number from 0 has a last
	// number one below its count.
	const [firstStation] = stationen
	const total = firstStation?.lastNumber ?? 0

	const aktion = useStorageSync<LesezeichenState | undefined>(
		() => {
			const storage = window.localStorage
			const lesezeichen = rundgangLesezeichen(storage, stationen)
			if (!lesezeichen) return undefined
			return {
				next: rundgangFortsetzenStation(storage, stationen),
				statuses: stationNavStatuses(storage, stationen, lesezeichen.id),
			}
		},
		undefined,
		[stationen],
	)

	return (
		<RundgangEintrag
			rundgang={rundgang}
			stationen={stationen}
			badge={<RundgangBadgeStatus total={total} stationen={stationen} />}
			aktion={
				aktion?.next && (
					<Link href={aktion.next.url} className={buttonVariants({ variant: 'default' })}>
						{t('rundgang.fortsetzenBeiStation', { number: aktion.next.number })}
						<Icon iconName="arrowRight" data-icon="inline-end" />
					</Link>
				)
			}
			stopStatuses={aktion?.statuses}
			{...props}
		/>
	)
}

export { RundgangEintragStatus }

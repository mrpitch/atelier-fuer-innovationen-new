'use client'

import Link from 'next/link'

import { Button, buttonVariants } from '@/components/ui/button'
import { Icon } from '@/components/ui/icons'
import type { Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import {
	gelesenStationCount,
	resetRundgang,
	rundgangFortsetzenStation,
	rundgangLesezeichen,
} from '@/lib/reading-state'

interface RundgangAktionenStatusProps {
	stationen: readonly Station[]
	// The Erstbesuch default's own destination ("Rundgang starten", Figma T05
	// "erstbesuch") — the content graph guarantees at least one Station per
	// Rundgang, so this is only ever undefined for a Rundgang with none.
	firstStation: Station | undefined
}

type Aktionen =
	{ kind: 'erstbesuch' } | { kind: 'begonnen'; next: Station | undefined; gelesen: number }

const ERSTBESUCH: Aktionen = { kind: 'erstbesuch' }

// The Bild-Hero's actions (Figma T05 "begonnen", 36594:10769, issue #200):
// "Rundgang starten" to the first Station before any Lesezeichen exists (the
// server-rendered Erstbesuch default, read from the reader's stored visits
// only after hydration — a true first-time reader's own state, so hydrating
// into it never changes what they see), or, once one does, "Fortsetzen bei
// Station n" to the Station right after it (rundgangFortsetzenStation,
// omitted once the Lesezeichen is already the route's own last Station) and
// "Rundgang neu beginnen" — shown only once the reader has gelesen at least
// one Station beyond the Lesezeichen itself, and resetting the Rundgang at
// once, with no confirmation dialog. A static export has no server to
// re-render against (static-export.md), so a reload is what shows the reset
// Erstbesuch state back, the same prerendered HTML this page already is.
function RundgangAktionenStatus({ stationen, firstStation }: RundgangAktionenStatusProps) {
	const aktionen = useStorageSync<Aktionen>(
		() => {
			const lesezeichen = rundgangLesezeichen(window.localStorage, stationen)
			if (!lesezeichen) return ERSTBESUCH
			return {
				kind: 'begonnen',
				next: rundgangFortsetzenStation(window.localStorage, stationen),
				gelesen: gelesenStationCount(window.localStorage, stationen, lesezeichen.id),
			}
		},
		ERSTBESUCH,
		[stationen],
	)

	function handleNeuBeginnen() {
		resetRundgang(window.localStorage, stationen)
		window.location.reload()
	}

	if (aktionen.kind === 'erstbesuch') {
		return (
			firstStation && (
				<Link href={firstStation.url} className={buttonVariants({ variant: 'default' })}>
					{t('rundgang.heroStarten')}
					<Icon iconName="arrowRight" data-icon="inline-end" />
				</Link>
			)
		)
	}

	return (
		<>
			{aktionen.next && (
				<Link href={aktionen.next.url} className={buttonVariants({ variant: 'default' })}>
					{t('rundgang.fortsetzenBeiStation', { number: aktionen.next.number })}
					<Icon iconName="arrowRight" data-icon="inline-end" />
				</Link>
			)}
			{aktionen.gelesen > 0 && (
				<Button variant="ghost" onClick={handleNeuBeginnen}>
					{t('rundgang.neuBeginnen')}
				</Button>
			)}
		</>
	)
}

export { RundgangAktionenStatus }

'use client'

import Link from 'next/link'

import { PageSection } from '@/components/layout/page-section'
import { Fortschritt } from '@/components/navigation/fortschritt'
import { buttonVariants } from '@/components/ui/button'
import { Illustration } from '@/components/ui/illustration'
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from '@/components/ui/item'
import type { Rundgang, Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import {
	gelesenStationCount,
	rundgangFortsetzenStation,
	rundgangLesezeichen,
	visitedAt,
} from '@/lib/reading-state'
import { formatRelativeDays } from '@/lib/utils/format-relative-days'

import type { RundgangMitStationen } from './rundgaenge-mit-stationen'

interface RundgaengeLesezeichenStatusProps {
	rundgaenge: readonly RundgangMitStationen[]
	// Every Station's Ort title, keyed by Station ID (issue #201): resolving
	// an Ort needs the ContentGraph, which can't cross into a Client Component
	// (static-export.md), so the Server Component resolves it once for every
	// Station up front. A Station standing at no Ort has no entry.
	ortTitelByStationId: Readonly<Record<string, string>>
}

interface Lesezeichen {
	rundgang: Rundgang
	station: Station
	total: number
	gelesen: number
	fortsetzenUrl: string
	visitedAtMs: number
}

// The Rundgänge-Hub's own "Sie waren zuletzt hier" note (Figma T07
// "begonnen" 36600:12187, issue #201): the reader's single most recently
// visited Station across every Rundgang, read from stored visits only after
// hydration — renders nothing on the server-rendered Erstbesuch markup or
// before any Rundgang has a Lesezeichen, a true first-time reader's own
// state, so hydrating into it never changes what they see. "Fortsetzen"
// continues to the next unread Station (rundgangFortsetzenStation), the same
// "Fortsetzen bei Station n" destination as the matching Rundgang-Eintrag's
// own action — falling back to the Lesezeichen's own Station once the
// Rundgang is already fully gelesen, so the button always has somewhere to
// go.
function RundgaengeLesezeichenStatus({
	rundgaenge,
	ortTitelByStationId,
}: RundgaengeLesezeichenStatusProps) {
	const lesezeichen = useStorageSync<Lesezeichen | undefined>(
		() => {
			const storage = window.localStorage
			const alleStationen = rundgaenge.flatMap((item) => item.stationen)
			const station = rundgangLesezeichen(storage, alleStationen)
			if (!station) return undefined
			const eintrag = rundgaenge.find((item) => item.rundgang.id === station.rundgangId)
			const visitedAtMs = visitedAt(storage, station.id)
			if (!eintrag || visitedAtMs === undefined) return undefined

			return {
				rundgang: eintrag.rundgang,
				station,
				total: eintrag.stationen[0]?.lastNumber ?? 0,
				gelesen: gelesenStationCount(storage, eintrag.stationen, station.id),
				fortsetzenUrl: (rundgangFortsetzenStation(storage, eintrag.stationen) ?? station).url,
				visitedAtMs,
			}
		},
		undefined,
		[rundgaenge],
	)

	if (!lesezeichen) return null

	const ort = ortTitelByStationId[lesezeichen.station.id]

	return (
		<PageSection data-slot="rundgaenge-lesezeichen-section">
			<div className="flex flex-col gap-7">
				<p className="text-sm text-muted-foreground">{t('rundgaenge.hub.lesezeichenEyebrow')}</p>
				<Item variant="outline">
					<ItemMedia>
						<Illustration
							id={lesezeichen.rundgang.id}
							label={lesezeichen.rundgang.title}
							className="size-14"
						/>
					</ItemMedia>
					<ItemContent>
						<ItemTitle>
							{ort
								? t('rundgaenge.hub.lesezeichenStationMitOrt', {
										number: lesezeichen.station.number,
										total: lesezeichen.total,
										ort,
									})
								: t('rundgaenge.hub.lesezeichenStationOhneOrt', {
										number: lesezeichen.station.number,
										total: lesezeichen.total,
									})}
						</ItemTitle>
						<ItemDescription>
							{t('rundgaenge.hub.lesezeichenBeschreibung', {
								title: lesezeichen.rundgang.title,
								zeit: formatRelativeDays(lesezeichen.visitedAtMs),
							})}
						</ItemDescription>
						<Fortschritt
							total={lesezeichen.total}
							current={lesezeichen.gelesen}
							className="w-full"
						/>
					</ItemContent>
					<ItemActions>
						<Link
							href={lesezeichen.fortsetzenUrl}
							className={buttonVariants({ variant: 'default' })}
						>
							{t('rundgaenge.hub.lesezeichenFortsetzen')}
						</Link>
					</ItemActions>
				</Item>
			</div>
		</PageSection>
	)
}

export { RundgaengeLesezeichenStatus }

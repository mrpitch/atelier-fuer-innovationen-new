'use client'

import { cn } from 'cn'
import Link from 'next/link'
import { useEffect } from 'react'

import { fullBleedBackground } from '@/components/layout/full-bleed'
import { Lesezeichen } from '@/components/reading-state/lesezeichen'
import { PageSection } from '@/components/stadt/page-section'
import { SectionTitle } from '@/components/stadt/section-title'
import { buttonVariants } from '@/components/ui/button'
import { Illustration } from '@/components/ui/illustration'
import type { Kapitel, Thema } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import {
	gelesenKapitelCount,
	gelesenStationCount,
	type ReadingStorage,
	rundgangFortsetzenStation,
	rundgangLesezeichen,
	themenWegFortsetzenKapitel,
	themenWegLesezeichen,
	visitedAt,
} from '@/lib/reading-state'
import { formatRelativeDays } from '@/lib/utils/format-relative-days'

import type { RundgangMitStationen } from './rundgaenge-mit-stationen'

interface StartWiederkehrStatusProps {
	rundgaenge: readonly RundgangMitStationen[]
	// An Ort's title per Station it stands at, resolved server-side the same
	// way the Rundgänge-Hub's own Lesezeichen note already does
	// (rundgaenge-lesezeichen-status.tsx) — a ContentGraph lookup that can't
	// cross into this Client Component.
	ortTitelByStationId: Readonly<Record<string, string>>
	kapitel: readonly Kapitel[]
	leitthema: Thema | undefined
}

interface Eintrag {
	key: string
	illustrationId: string
	illustrationLabel: string
	titel: string
	beschreibung: string
	fortschritt: { aktuell: number; gesamt: number }
	actionLabel: string
	actionHref: string
}

function buildRundgangEintrag(
	storage: ReadingStorage,
	{ rundgang, stationen }: RundgangMitStationen,
	ortTitelByStationId: Readonly<Record<string, string>>,
): Eintrag | undefined {
	const station = rundgangLesezeichen(storage, stationen)
	if (!station) return undefined
	const visitedAtMs = visitedAt(storage, station.id)
	if (visitedAtMs === undefined) return undefined

	const total = stationen[0]?.lastNumber ?? 0
	const ort = ortTitelByStationId[station.id]

	return {
		key: rundgang.id,
		illustrationId: rundgang.id,
		illustrationLabel: rundgang.title,
		titel: ort
			? t('rundgaenge.hub.lesezeichenStationMitOrt', { number: station.number, total, ort })
			: t('rundgaenge.hub.lesezeichenStationOhneOrt', { number: station.number, total }),
		beschreibung: t('rundgaenge.hub.lesezeichenBeschreibung', {
			title: rundgang.title,
			zeit: formatRelativeDays(visitedAtMs),
		}),
		fortschritt: { aktuell: gelesenStationCount(storage, stationen, station.id), gesamt: total },
		actionLabel: t('rundgaenge.hub.lesezeichenFortsetzen'),
		actionHref: (rundgangFortsetzenStation(storage, stationen) ?? station).url,
	}
}

function buildThemenWegEintrag(
	storage: ReadingStorage,
	kapitel: readonly Kapitel[],
	leitthema: Thema,
): Eintrag | undefined {
	const item = themenWegLesezeichen(storage, kapitel)
	if (!item) return undefined

	const gelesen = gelesenKapitelCount(storage, kapitel, item.id)

	return {
		key: leitthema.id,
		illustrationId: leitthema.id,
		illustrationLabel: leitthema.title,
		titel: t('start.wiederkehr.kapitelTitel', { number: item.number, total: kapitel.length }),
		beschreibung:
			gelesen > 0
				? t('start.wiederkehr.themenWegBeschreibung', { title: leitthema.title, bis: gelesen })
				: t('start.wiederkehr.themenWegBeschreibungOhneGelesen', { title: leitthema.title }),
		fortschritt: { aktuell: gelesen, gesamt: kapitel.length },
		actionLabel: t('start.wiederkehr.weiterlesen'),
		actionHref: (themenWegFortsetzenKapitel(storage, kapitel) ?? item).url,
	}
}

// The Startseite's "Willkommen zurück" block (Figma T01 Wiederkehr, issue
// #202): one Lesezeichen per started Rundgang, in `rundgaenge` order, plus
// one for the Themen-Weg when it has one — read from stored visits after
// hydration, the same "renders nothing until the reader's own visits are
// known" shape as every other reading-state wrapper. Unlike those, this
// block's own shell always renders (first-paint.ts, globals.css's
// `wiederkehr:` variant): the data-returning attribute shows it before
// paint, on top of `StartHub`'s own Erstbesuch Hero — which stays, unchanged,
// in both states — so switching it on never flashes or shifts anything
// else on the page.
//
// A reader can have a stored visit (data-returning set) without a Lesezeichen
// here — the only page they opened was a Themen-Ort, a Viertel or an
// Abschnitt whose own Kapitel they never opened. Once hydration confirms
// there is truly no Lesezeichen, this corrects `data-returning` itself,
// falling back to Erstbesuch through the same attribute first-paint.ts set —
// not a second, independent toggle.
function StartWiederkehrStatus({
	rundgaenge,
	ortTitelByStationId,
	kapitel,
	leitthema,
}: StartWiederkehrStatusProps) {
	const eintraege = useStorageSync<readonly Eintrag[] | undefined>(
		() => {
			const storage = window.localStorage
			const rundgangEintraege = rundgaenge.flatMap((item) => {
				const eintrag = buildRundgangEintrag(storage, item, ortTitelByStationId)
				return eintrag ? [eintrag] : []
			})
			const themenWegEintrag = leitthema
				? buildThemenWegEintrag(storage, kapitel, leitthema)
				: undefined
			return themenWegEintrag ? [...rundgangEintraege, themenWegEintrag] : rundgangEintraege
		},
		undefined,
		[rundgaenge, ortTitelByStationId, kapitel, leitthema],
	)

	useEffect(() => {
		if (eintraege?.length === 0) {
			document.documentElement.removeAttribute('data-returning')
		}
	}, [eintraege])

	return (
		<PageSection
			data-slot="start-wiederkehr-section"
			// Figma tints this band Mint (36579:10749's own "Willkommen zurück"
			// frame); the code uses Pappe instead, the same substitute the
			// Rundgänge section already made for the same reason — no Mint token
			// exists in the Kartei palette (kartei-design-system.md, Open
			// deviations, "the Rundgänge band is tinted Pappe").
			className={cn(fullBleedBackground, 'hidden bg-secondary wiederkehr:block')}
		>
			<div className="mb-10">
				<SectionTitle
					tagline={t('start.wiederkehr.tagline')}
					title={t('start.wiederkehr.heading')}
				/>
			</div>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				{eintraege?.map((eintrag) => (
					<Lesezeichen
						key={eintrag.key}
						illustration={
							<Illustration
								id={eintrag.illustrationId}
								label={eintrag.illustrationLabel}
								className="size-14"
							/>
						}
						titel={eintrag.titel}
						beschreibung={eintrag.beschreibung}
						fortschritt={eintrag.fortschritt}
						action={
							<Link href={eintrag.actionHref} className={buttonVariants({ variant: 'default' })}>
								{eintrag.actionLabel}
							</Link>
						}
					/>
				))}
			</div>
		</PageSection>
	)
}

export { StartWiederkehrStatus }

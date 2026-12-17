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

// What every Wiederkehr view needs, resolved server-side and passed down as
// props (a ContentGraph can't cross into a Client Component,
// static-export.md): the Rundgänge with their Stationen, an Ort's title per
// Station (the same lookup the Rundgänge-Hub's own Lesezeichen note uses,
// rundgaenge-lesezeichen-status.tsx), the Kapitel and the Leitthema.
interface WiederkehrDaten {
	rundgaenge: readonly RundgangMitStationen[]
	ortTitelByStationId: Readonly<Record<string, string>>
	kapitel: readonly Kapitel[]
	leitthema: Thema | undefined
}

interface Eintrag {
	// When the reader last opened it, to put the newest first.
	besuchtAm: number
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
		besuchtAm: visitedAtMs,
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
		besuchtAm: visitedAt(storage, item.id) ?? 0,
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

// One Eintrag per started Rundgang and for the Themen-Weg when it has a
// Lesezeichen, the one the reader opened last first. Read from stored visits,
// so it runs only in the browser.
function buildWiederkehrEintraege(
	storage: ReadingStorage,
	{ rundgaenge, ortTitelByStationId, kapitel, leitthema }: WiederkehrDaten,
): Eintrag[] {
	const rundgangEintraege = rundgaenge.flatMap((item) => {
		const eintrag = buildRundgangEintrag(storage, item, ortTitelByStationId)
		return eintrag ? [eintrag] : []
	})
	const themenWegEintrag = leitthema
		? buildThemenWegEintrag(storage, kapitel, leitthema)
		: undefined
	return [...rundgangEintraege, ...(themenWegEintrag ? [themenWegEintrag] : [])].sort(
		(a, b) => b.besuchtAm - a.besuchtAm,
	)
}

// `undefined` until the reader's own visits are known after hydration, the
// same "renders nothing until then" shape as every reading-state wrapper.
function useWiederkehrEintraege(daten: WiederkehrDaten): readonly Eintrag[] | undefined {
	return useStorageSync<readonly Eintrag[] | undefined>(
		() => buildWiederkehrEintraege(window.localStorage, daten),
		undefined,
		[daten],
	)
}

export {
	buildRundgangEintrag,
	buildThemenWegEintrag,
	buildWiederkehrEintraege,
	type Eintrag,
	useWiederkehrEintraege,
	type WiederkehrDaten,
}

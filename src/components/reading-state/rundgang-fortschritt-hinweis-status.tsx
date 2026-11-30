'use client'

import { Fortschritt } from '@/components/navigation/fortschritt'
import type { Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { gelesenStationCount, rundgangLesezeichen } from '@/lib/reading-state'
import { shortTitleOrTitle } from '@/lib/utils/short-title-or-title'

interface RundgangFortschrittHinweisStatusProps {
	// The Rundgang's last Station number — Fortschritt's own segment count
	// (fortschritt.tsx).
	total: number
	stationen: readonly Station[]
}

interface FortschrittHinweis {
	gelesen: number
	zuletztNumber: number
	zuletztTitle: string
}

// The Bild-Hero's Fortschritt bar and its "Zuletzt bei Station n · Titel"
// caption (Figma T05 "begonnen", 36594:10769, issue #200): shown once the
// reader has a Lesezeichen in this Rundgang, read from the reader's stored
// visits after hydration. Renders nothing on the server-rendered Erstbesuch
// markup or before the Lesezeichen is known — a true first-time reader's own
// state, so hydrating into it never changes what they see. The fill excludes
// the Lesezeichen itself, the same way FortschrittStatus excludes the
// current Station on a Station page (fortschritt-status.tsx): it is where
// the reader stands, not yet counted among what is behind them.
function RundgangFortschrittHinweisStatus({
	total,
	stationen,
}: RundgangFortschrittHinweisStatusProps) {
	const hinweis = useStorageSync<FortschrittHinweis | undefined>(
		() => {
			const lesezeichen = rundgangLesezeichen(window.localStorage, stationen)
			if (!lesezeichen) return undefined
			return {
				gelesen: gelesenStationCount(window.localStorage, stationen, lesezeichen.id),
				zuletztNumber: lesezeichen.number,
				zuletztTitle: shortTitleOrTitle(lesezeichen),
			}
		},
		undefined,
		[stationen],
	)

	if (!hinweis) return null

	return (
		<div className="flex flex-col gap-2">
			{/* 169px: the Fortschritt bar's own width beside the Bild-Hero's intro
			    text (Figma T05 "begonnen" 36594:10769). */}
			{/* eslint-disable-next-line restrictions/arbitrary-size-classes */}
			<Fortschritt total={total} current={hinweis.gelesen} className="w-[169px]" />
			<p className="text-xs text-muted-foreground">
				{t('rundgang.zuletztBeiStation', {
					number: hinweis.zuletztNumber,
					title: hinweis.zuletztTitle,
				})}
			</p>
		</div>
	)
}

export { RundgangFortschrittHinweisStatus }

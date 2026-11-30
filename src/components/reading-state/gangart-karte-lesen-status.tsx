'use client'

import { Fortschritt } from '@/components/navigation/fortschritt'
import type { Kapitel } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { gelesenKapitelCount, themenWegLesezeichen } from '@/lib/reading-state'

interface GangartKarteLesenStatusProps {
	kapitel: readonly Kapitel[]
}

interface LesenLesezeichen {
	total: number
	gelesen: number
	von: number
	kapitelNumber: number
}

// The Lesen Gangart-Karte's Fortschritt bar and bookmark line (Figma T02
// Gangarten frame 36586:9180, "Kapitel 1–2 gelesen · Ihr Lesezeichen:
// Kapitel n", issue #198): shown once the reader has a Lesezeichen anywhere
// in the Themen-Weg, read from stored visits after hydration. Figma's own
// instance names an Abschnitt instead ("Ihr Lesezeichen: Abschnitt 3.1") —
// this names the Kapitel, per issue #198's own acceptance criteria ("names
// its Station or Kapitel"): themenWegLesezeichen (lesezeichen.ts) resolves
// only to a Kapitel, not an Abschnitt. `total` is every Kapitel there is
// (the same count buildLesenGangart's own "Alle n Kapitel" names), not the
// highest Kapitel number — a Viertel without a Kapitel of its own
// (rundgang/gangarten.ts's own notes) can leave a gap in the numbering that
// this total doesn't chase. Fortschritt's own default accessible name
// counts Stationen, so this names Kapitel instead (`label`).
function GangartKarteLesenStatus({ kapitel }: GangartKarteLesenStatusProps) {
	const [firstKapitel] = kapitel
	const lesezeichen = useStorageSync<LesenLesezeichen | undefined>(
		() => {
			const item = themenWegLesezeichen(window.localStorage, kapitel)
			if (!item || !firstKapitel) return undefined
			return {
				total: kapitel.length,
				gelesen: gelesenKapitelCount(window.localStorage, kapitel, item.id),
				von: firstKapitel.number,
				kapitelNumber: item.number,
			}
		},
		undefined,
		[kapitel],
	)

	if (!lesezeichen) return null

	const bis = lesezeichen.von + lesezeichen.gelesen - 1

	return (
		<div className="flex flex-col gap-2">
			<Fortschritt
				total={lesezeichen.total}
				current={lesezeichen.gelesen}
				label={t('viertel.wege.kapitelFortschrittLabel', {
					n: lesezeichen.gelesen,
					total: lesezeichen.total,
				})}
			/>
			<p className="text-xs text-muted-foreground">
				{lesezeichen.gelesen > 0
					? t('viertel.wege.lesenLesezeichen', {
							von: lesezeichen.von,
							bis,
							number: lesezeichen.kapitelNumber,
						})
					: t('viertel.wege.lesenLesezeichenOhneGesehen', { number: lesezeichen.kapitelNumber })}
			</p>
		</div>
	)
}

export { GangartKarteLesenStatus }

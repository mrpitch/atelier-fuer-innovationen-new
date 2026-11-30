'use client'

import { Fortschritt } from '@/components/navigation/fortschritt'
import type { Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { gelesenStationCount, rundgangLesezeichen } from '@/lib/reading-state'

interface GangartKarteSchauenStatusProps {
	stationen: readonly Station[]
}

interface SchauenLesezeichen {
	total: number
	gelesen: number
	von: number
	stationNumber: number
}

// The Schauen Gangart-Karte's Fortschritt bar and bookmark line (Figma T02
// Gangarten frame 36586:9180, "Stationen 0–2 gesehen · Ihr Lesezeichen:
// Station n", issue #198): shown once the reader has a Lesezeichen anywhere
// in this Rundgang, read from stored visits after hydration — the Figma
// frame itself keeps this hidden until then. `gelesen` excludes the
// Lesezeichen itself, the same fill rule as RundgangFortschrittHinweisStatus;
// the "Stationen von–bis gesehen" range is left out once it would be empty
// (the Lesezeichen is the route's own first Station, nothing read before
// it yet).
function GangartKarteSchauenStatus({ stationen }: GangartKarteSchauenStatusProps) {
	const [firstStation] = stationen
	const lesezeichen = useStorageSync<SchauenLesezeichen | undefined>(
		() => {
			const station = rundgangLesezeichen(window.localStorage, stationen)
			if (!station || !firstStation) return undefined
			return {
				total: firstStation.lastNumber,
				gelesen: gelesenStationCount(window.localStorage, stationen, station.id),
				von: firstStation.number,
				stationNumber: station.number,
			}
		},
		undefined,
		[stationen],
	)

	if (!lesezeichen) return null

	const bis = lesezeichen.von + lesezeichen.gelesen - 1

	return (
		<div className="flex flex-col gap-2">
			<Fortschritt total={lesezeichen.total} current={lesezeichen.gelesen} />
			<p className="text-xs text-muted-foreground">
				{lesezeichen.gelesen > 0
					? t('viertel.wege.schauenLesezeichen', {
							von: lesezeichen.von,
							bis,
							number: lesezeichen.stationNumber,
						})
					: t('viertel.wege.schauenLesezeichenOhneGesehen', { number: lesezeichen.stationNumber })}
			</p>
		</div>
	)
}

export { GangartKarteSchauenStatus }

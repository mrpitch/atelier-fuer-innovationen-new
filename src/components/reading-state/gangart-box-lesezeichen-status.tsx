'use client'

import type { Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { rundgangLesezeichen } from '@/lib/reading-state'

interface GangartBoxLesezeichenStatusProps {
	stationen: readonly Station[]
}

// The Kapitel-Randspalte's Gangart-Box bookmark line (Figma 36588:15830's
// own "Hinweis" default, "Ihr Lesezeichen im Rundgang: Station n.", issue
// #198): shown once the reader has a Lesezeichen anywhere in this Rundgang,
// read from stored visits after hydration — not necessarily the Station
// this very Kapitel page names in the Gangart-Box's own `titel`
// (kapitel-randspalte.tsx), since the Lesezeichen can sit anywhere along
// the route. Renders nothing on the server-rendered Erstbesuch markup or
// before the Lesezeichen is known, the same hydration-safety as
// RundgangFortschrittHinweisStatus.
function GangartBoxLesezeichenStatus({ stationen }: GangartBoxLesezeichenStatusProps) {
	const lesezeichen = useStorageSync<Station | undefined>(
		() => rundgangLesezeichen(window.localStorage, stationen),
		undefined,
		[stationen],
	)

	if (!lesezeichen) return null

	return (
		<p className="text-xs text-muted-foreground">
			{t('gangart.lesezeichen', { number: lesezeichen.number })}
		</p>
	)
}

export { GangartBoxLesezeichenStatus }

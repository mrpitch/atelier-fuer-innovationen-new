'use client'

import { Badge } from '@/components/ui/badge'
import type { Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { gelesenStationCount, rundgangLesezeichen } from '@/lib/reading-state'

interface RundgangBadgeStatusProps {
	// The Rundgang's last Station number — Fortschritt's own segment count
	// (fortschritt.tsx), the same total this badge's own fraction counts
	// against.
	total: number
	stationen: readonly Station[]
}

// The Bild-Hero's "● Begonnen · n/N" Badge (Figma T05 "begonnen",
// 36594:10769, issue #200): shown once the reader has a Lesezeichen in this
// Rundgang, read from the reader's stored visits after hydration. Renders
// nothing on the server-rendered Erstbesuch markup or before the Lesezeichen
// is known — a true first-time reader's own state, so hydrating into it
// never changes what they see.
function RundgangBadgeStatus({ total, stationen }: RundgangBadgeStatusProps) {
	const gelesen = useStorageSync(
		() => {
			const lesezeichen = rundgangLesezeichen(window.localStorage, stationen)
			if (!lesezeichen) return undefined
			return gelesenStationCount(window.localStorage, stationen, lesezeichen.id)
		},
		undefined,
		[stationen],
	)

	if (gelesen === undefined) return null

	return (
		<Badge variant="secondary">
			<span
				aria-hidden="true"
				data-icon="inline-start"
				className="size-1.5 rounded-full bg-current"
			/>
			{t('rundgang.statusBegonnen', { n: gelesen, total })}
		</Badge>
	)
}

export { RundgangBadgeStatus }

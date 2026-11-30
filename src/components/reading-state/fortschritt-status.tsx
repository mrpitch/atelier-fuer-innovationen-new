'use client'

import { Fortschritt } from '@/components/navigation/fortschritt'
import type { Station } from '@/lib/content'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { gelesenStationCount } from '@/lib/reading-state'

interface FortschrittStatusProps {
	total: number
	// The Rundgang's Stationen in route order — gelesenStationCount's own
	// input for counting the reader's real visits (issue #196).
	stationen: readonly Station[]
	current: Station
	className?: string
}

// Fortschritt's own live fill (issue #196): the reader's real gelesen count,
// read from window.localStorage after hydration, current Station excluded
// (it's "aktuell" on the Stopps, not yet "gelesen" here either). The
// server-rendered markup fills none — the Erstbesuch default a true
// first-time reader's own stored visits also produce, so hydrating into it
// never changes what they see.
function FortschrittStatus({ total, stationen, current, className }: FortschrittStatusProps) {
	const gelesen = useStorageSync(
		() => gelesenStationCount(window.localStorage, stationen, current.id),
		0,
		[stationen, current.id],
	)

	return <Fortschritt total={total} current={gelesen} className={className} />
}

export { FortschrittStatus }

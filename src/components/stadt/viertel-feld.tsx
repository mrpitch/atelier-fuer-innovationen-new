'use client'

import type { Viertel } from '@/lib/content'
import { useHydrated } from '@/lib/hooks/use-hydrated'
import { viertelStatus } from '@/lib/reading-state'

import { PlanFeld } from './plan-feld'

interface ViertelFeldProps {
	readonly viertel: Viertel
	readonly aktuellId: string
}

// A Viertel's own Plan-Feld on the Mini-Stadtplan: "gelesen" only once
// hydrated (useHydrated, issue #197) — the server-rendered markup stays the
// Erstbesuch state (`viertelStatus` would otherwise read real `localStorage`
// during the server render, which has none, but also can't disagree with
// what the client re-checks a moment later). The one leaf of MiniStadtplan
// that needs `localStorage`, so it's the one piece marked 'use client'
// (react-component-conventions.md: smallest component that needs it) — the
// grid around it stays static HTML.
function ViertelFeld({ viertel, aktuellId }: ViertelFeldProps) {
	const hydrated = useHydrated()
	const status =
		viertel.id === aktuellId
			? 'aktuell'
			: hydrated
				? viertelStatus(window.localStorage, viertel)
				: 'offen'
	return <PlanFeld nummer={String(viertel.number)} status={status} />
}

export { ViertelFeld }

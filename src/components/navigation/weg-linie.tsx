'use client'

import { useHydrated } from '@/lib/hooks/use-hydrated'
import { kapitelStatus } from '@/lib/reading-state'

interface WegLinieKapitel {
	readonly abschnittIds: readonly string[]
}

interface WegLinieProps {
	readonly first: WegLinieKapitel
	readonly second: WegLinieKapitel
	readonly ausrichtung: 'ausgeklappt' | 'eingeklappt'
}

// A Kapitel is gelesen once every one of its own Abschnitte is (glossary:
// Gelesen) — only hydrated reads the real stored visits (issue #197); before
// that, the server-rendered markup stays the Erstbesuch state.
function kapitelGelesen(item: WegLinieKapitel, hydrated: boolean): boolean {
	if (!hydrated) return false
	return (
		kapitelStatus(
			window.localStorage,
			item.abschnittIds.map((id) => ({ id })),
		) === 'gelesen'
	)
}

// Between two Kapitel rows (Figma 36531:11523): "gelesen" only once both
// neighbouring Kapitel are (issue #197). The one leaf of ThemenWeg that needs
// `localStorage`, so it's the one piece of that sidebar marked 'use client'
// (react-component-conventions.md: smallest component that needs it) — the
// rest of ThemenWeg stays static HTML, the same split visit-recorder.tsx
// draws for recording a visit. `ausrichtung` widens the connector next to the
// expanded, current Kapitel.
//
// Figma's own "gelesen" variant is a colour swap only (Petrol vs. Pappe),
// which "status is not conveyed by colour alone" (issue #197) rules out —
// the same reasoning PlanFeld's own border follows. "gelesen" also widens the
// line, so the two stay distinct by shape, not colour alone.
function WegLinie({ first, second, ausrichtung }: WegLinieProps) {
	const hydrated = useHydrated()
	const status = kapitelGelesen(first, hydrated) && kapitelGelesen(second, hydrated)

	return (
		<li aria-hidden="true" className="flex justify-center py-1">
			<span
				data-slot="weg-linie"
				data-status={status ? 'gelesen' : 'offen'}
				data-ausrichtung={ausrichtung}
				className="w-0.5 rounded-full bg-border data-[ausrichtung=ausgeklappt]:h-6 data-[ausrichtung=eingeklappt]:h-3 data-[status=gelesen]:w-1 data-[status=gelesen]:bg-primary"
			/>
		</li>
	)
}

export { WegLinie }

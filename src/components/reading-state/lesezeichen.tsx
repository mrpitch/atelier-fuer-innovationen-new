import { cn } from 'cn'
import type * as React from 'react'

import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from '@/components/ui/item'
import { Progress } from '@/components/ui/progress'

interface LesezeichenProps extends React.ComponentProps<'div'> {
	illustration: React.ReactNode
	titel: React.ReactNode
	beschreibung: React.ReactNode
	// How far the reader got, for the Progress bar below `beschreibung`:
	// `aktuell` gelesen out of `gesamt` (a Rundgang's Stationen or a Themen-
	// Weg's Kapitel) — the caller's own gelesen count, not the Lesezeichen's
	// own position, the same shape `gelesenStationCount`/`gelesenKapitelCount`
	// already return.
	fortschritt: { aktuell: number; gesamt: number }
	// The caller's own CTA, built with `buttonVariants` — the same slot shape
	// as `ThemaKarte`'s own `action` (thema-karte.tsx), since the label
	// ("Fortsetzen", "Weiterlesen") and destination differ per caller.
	action: React.ReactNode
}

// Xenia / Lesezeichen (Figma component 36578:8601/36578:8690, the
// Startseite's "Willkommen zurück" block, issue #202): one Rundgang's or
// Themen-Weg's own bookmark, an `Item` (the same primitive the Rundgänge-
// Hub's own Lesezeichen note already builds on, rundgaenge-lesezeichen-
// status.tsx) with an illustration, a two-line title/description, a
// continuous Progress bar and a trailing action.
function Lesezeichen({
	illustration,
	titel,
	beschreibung,
	fortschritt,
	action,
	className,
	...props
}: LesezeichenProps) {
	return (
		<Item data-slot="lesezeichen" variant="outline" className={cn(className)} {...props}>
			<ItemMedia>{illustration}</ItemMedia>
			<ItemContent>
				<ItemTitle>{titel}</ItemTitle>
				<ItemDescription>{beschreibung}</ItemDescription>
				<Progress value={fortschritt.aktuell} max={fortschritt.gesamt} className="w-full" />
			</ItemContent>
			<ItemActions>{action}</ItemActions>
		</Item>
	)
}

export { Lesezeichen }

import { cn } from 'cn'
import type * as React from 'react'

import { t } from '@/lib/dictionary'

interface FortschrittProps extends React.ComponentProps<'div'> {
	// The Rundgang's last Station number ("Station n von N") — one segment per
	// leg of the route, the same count for every Station of this Rundgang.
	total: number
	// How many Stationen count as filled, from the first: the reader's own
	// gelesen count (issue #196), not necessarily the current Station's own
	// number — a reader who skipped ahead or hasn't opened every prior
	// Station yet fills fewer segments than their position.
	current: number
	// Overrides the accessible name below for a caller counting something
	// other than Stationen (the Lesen Gangart-Karte's own Kapitel count,
	// issue #198) — the default names Stationen, this seam's only caller
	// until then.
	label?: string
}

// Xenia / Weg / Fortschritt (Figma component set 36531:11605, named
// "Fortschritt 8" for its own worked example, Besuch im Zentrum's eight
// segments): a segmented bar on the Rundgang-Leiste, filled to the reader's
// own gelesen count. The adjacent "Station n von N" text states the
// position, not the read count, so this carries its own accessible name
// (issue #196: "not conveyed by colour alone") as a progressbar instead of
// aria-hidden. Its own `data-slot`, not the generic "fortschritt" the
// Ebenen-Leiste's own progress dots already claim (issue #85,
// ebenen-leiste.tsx) — a different Figma component, drawn with different
// tokens, that this one doesn't replace.
function Fortschritt({ total, current, label, className, ...props }: FortschrittProps) {
	function segmentClassName(filled: boolean) {
		// 3px: the Fortschritt segment's own height (Figma 36531:11605).
		// eslint-disable-next-line restrictions/arbitrary-size-classes
		return cn('h-[3px] flex-1 rounded-full', filled ? 'bg-primary' : 'bg-border')
	}

	return (
		<div
			role="progressbar"
			aria-valuenow={current}
			aria-valuemin={0}
			aria-valuemax={total}
			aria-label={label ?? t('rundgang.fortschrittLabel', { n: current, total })}
			data-slot="rundgang-fortschritt"
			className={cn('flex items-center gap-1', className)}
			{...props}
		>
			{Array.from({ length: total }, (_, index) => (
				<span key={index} className={segmentClassName(index < current)} />
			))}
		</div>
	)
}

export { Fortschritt }

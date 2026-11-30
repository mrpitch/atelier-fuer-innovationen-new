import { cn } from 'cn'
import type * as React from 'react'

import { MonoLabel } from '@/components/ui/mono-label'

interface SteckbriefFaktProps extends React.ComponentProps<'div'> {
	label: string
	wert: string
}

// Xenia / Inhaltsseite / Steckbrief-Fakt (Figma 36584:15363): an uppercase
// DM Mono label over a display serif 22px value, the one fact shape every
// Steckbrief repeats — the Viertel's own (steckbrief.tsx) and, from issue
// #186, an Ereignis's "Auf einen Blick" facts.
function SteckbriefFakt({ label, wert, className, ...props }: SteckbriefFaktProps) {
	return (
		<div data-slot="steckbrief-fakt" className={cn('flex flex-col gap-2.5', className)} {...props}>
			<MonoLabel tone="muted" render={<dt />}>
				{label}
			</MonoLabel>
			<dd className="font-heading text-[22px] leading-tight text-foreground">{wert}</dd>
		</div>
	)
}

export { SteckbriefFakt }

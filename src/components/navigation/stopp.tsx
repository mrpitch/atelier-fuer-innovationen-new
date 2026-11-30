import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import Link from 'next/link'
import type * as React from 'react'

import { Illustration } from '@/components/ui/illustration'
import { type DictionaryKey, t } from '@/lib/dictionary'

const stoppVariants = cva(
	'flex flex-col items-center gap-1 rounded-sm p-1 font-mono text-xs font-medium',
	{
		variants: {
			status: {
				aktuell: 'border border-primary bg-secondary text-primary',
				// Figma's own Status=gelesen and Status=offen variants (36585:8190,
				// 36585:8228) share the same fills and Nummer colour; only the
				// Media slot's own opacity tells them apart (stoppMediaVariants
				// below). `data-status` and the sr-only status label carry the rest
				// (issue #196).
				gelesen: 'text-muted-foreground',
				offen: 'text-muted-foreground',
			},
		},
		defaultVariants: { status: 'offen' },
	},
)

// The Illustration's own 45% opacity in Figma's Status=offen variant
// (36585:8228) — full opacity for "gelesen" and "aktuell" (issue #196).
const stoppMediaVariants = cva('size-9', {
	variants: {
		status: {
			aktuell: '',
			gelesen: '',
			offen: 'opacity-45',
		},
	},
	defaultVariants: { status: 'offen' },
})

type StoppStatus = NonNullable<VariantProps<typeof stoppVariants>['status']>

const statusLabelKeys = {
	aktuell: 'stopp.statusAktuell',
	gelesen: 'stopp.statusGelesen',
	offen: 'stopp.statusOffen',
} as const satisfies Record<StoppStatus, DictionaryKey>

// The status in words, for a reader who can't see the Media opacity or the
// "aktuell" border/colour (issue #196: "not conveyed by colour alone"). `null`
// is cva's own way to skip a variant (VariantProps' type, not a caller of
// this component ever writing one) — treated the same as "offen" wherever it
// reaches here, same as stoppVariants' and stoppMediaVariants' own
// defaultVariants already do.
function stoppStatusLabel(status: StoppStatus | null) {
	return t(statusLabelKeys[status ?? 'offen'])
}

interface StoppProps
	extends Omit<React.ComponentProps<typeof Link>, 'href'>, VariantProps<typeof stoppVariants> {
	href: string
	nummer: number
	illustrationId: string
	illustrationLabel: string
}

// Xenia / Weg / Stopp (Figma component set 36585:8230, issue #97): one place
// on the Weg-Leiste — its 36px illustration over its own number. "aktuell"
// is the Figma variant: Petrolschleier with a Petrol ring and a Petrol
// Nummer (Kartei design system, Mist Rule and the Ink Rule's current-Stopp
// exception; issue #109). A Rundgang-Übersicht (issue #118) tracks no
// current position and sets every Stopp "offen"; a Station's own
// Stationsnavigation and the Weg-Leiste's Rundgang mode (issue #196) derive
// "gelesen" from the reader's stored visits instead.
function Stopp({
	href,
	nummer,
	illustrationId,
	illustrationLabel,
	status = 'offen',
	className,
	...props
}: StoppProps) {
	return (
		<Link
			href={href}
			data-slot="stopp"
			data-status={status}
			aria-current={status === 'aktuell' ? 'page' : undefined}
			className={cn(stoppVariants({ status }), className)}
			{...props}
		>
			<Illustration
				id={illustrationId}
				label={illustrationLabel}
				className={stoppMediaVariants({ status })}
			/>
			<span>{nummer}</span>
			<span className="sr-only">{stoppStatusLabel(status)}</span>
		</Link>
	)
}

export { Stopp, stoppMediaVariants, type StoppStatus, stoppStatusLabel, stoppVariants }

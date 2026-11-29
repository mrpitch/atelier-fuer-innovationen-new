import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import type * as React from 'react'

const planFeldVariants = cva('flex items-center justify-center rounded-none font-mono text-xs', {
	variants: {
		// "aktuell" is the Figma fill: Petrol with white text (Kartei design
		// system, Petrol Rule: the current place on the Mini-Stadtplan; issue
		// #109). "gelesen" renders the place visited on this device (glossary:
		// Gelesen, which avoids "besucht" — Figma's own name for this variant,
		// component set 36585:8629); it binds the fill to the chart-4 token
		// (Schieferblau) and the text to secondary-foreground (Tiefpetrol),
		// both read from the component's own variables, not restated here.
		// Figma's own fill is a hue swap only: chart-4 and primary sit at the
		// same lightness in both themes (variables-kartei.css), so "gelesen"
		// also gets a Haarlinie border — not in Figma, but a shape a reader who
		// can't tell the two hues apart still sees (issue #197: "status is not
		// conveyed by colour alone").
		status: {
			gelesen: 'border border-border bg-chart-4 text-secondary-foreground',
			aktuell: 'bg-primary text-primary-foreground',
			offen: 'bg-card text-card-foreground',
		},
	},
	defaultVariants: { status: 'offen' },
})

interface PlanFeldProps extends React.ComponentProps<'div'>, VariantProps<typeof planFeldVariants> {
	nummer: string
}

// Xenia / Stadt / Plan-Feld (Figma component set 36585:8629): one tile of
// the Mini-Stadtplan — a 26px square naming its place's number, Petrol when
// it's the current place, Schieferblau once gelesen, Karteikarte otherwise.
function PlanFeld({ nummer, status = 'offen', className, ...props }: PlanFeldProps) {
	return (
		<div
			data-slot="plan-feld"
			data-status={status}
			// 26px: the Plan-Feld size (Figma Plan-Feld 36585:8629).
			// eslint-disable-next-line restrictions/arbitrary-size-classes
			className={cn('size-[26px]', planFeldVariants({ status }), className)}
			{...props}
		>
			{nummer}
		</div>
	)
}

export { PlanFeld, planFeldVariants }

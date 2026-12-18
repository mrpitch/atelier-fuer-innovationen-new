import type * as React from 'react'

// Xenia / Logo / Marke (Figma 37035:8037, Variante B "Grundriss"): a floor plan
// with two dashed paths crossing in a Standort dot, on the Illustration disc.
// Colours are token classes like the drawings (illustrations/), so the mark
// follows Light and Dark. The Favicon (src/app/icon.svg) is the same drawing
// with fixed Light colours, no ground line and heavier strokes.
function LogoMarke(props: React.ComponentProps<'svg'>) {
	return (
		<svg data-slot="logo-marke" aria-hidden="true" viewBox="0 0 240 240" {...props}>
			<circle cx="120" cy="112" r="92" className="fill-secondary" />
			<path
				fill="none"
				d="M28 196H212"
				strokeWidth="2"
				strokeLinecap="round"
				className="stroke-foreground"
			/>
			<rect
				x="60"
				y="52"
				width="120"
				height="120"
				strokeWidth="5"
				strokeLinejoin="round"
				className="fill-card stroke-foreground"
			/>
			<path
				fill="none"
				d="M60 52L180 172M60 172L180 52"
				strokeWidth="4"
				strokeLinecap="round"
				strokeDasharray="4 8"
				className="stroke-primary"
			/>
			<circle cx="60" cy="172" r="6" className="fill-primary" />
			<circle cx="180" cy="172" r="6" className="fill-primary" />
			<circle cx="60" cy="52" r="6" className="fill-primary" />
			<circle cx="120" cy="112" r="12" strokeWidth="3" className="fill-primary stroke-foreground" />
			<circle cx="180" cy="52" r="15" strokeWidth="3" className="fill-chart-4 stroke-foreground" />
		</svg>
	)
}

export { LogoMarke }

import { cn } from 'cn'
import type * as React from 'react'

import { Lead } from '@/components/ui/lead'
import { MonoLabel } from '@/components/ui/mono-label'

interface InhaltsseiteLayoutProps extends React.ComponentProps<'div'> {
	eyebrow: React.ReactNode
	title: string
	// An Aufsatz sets none (its byline sits in `meta` instead); a Dossier,
	// Mosaik-Baustein and Ereignis set the Italic subtitle (Kartei design
	// system, Layout: "Seitenkopf … an Italic subtitle").
	lead?: React.ReactNode
	// The optional mono meta line (Kartei design system, Layout:
	// "Seitenkopf"), e.g. a Dossier's Badge-plus-Umfang row — fully the
	// caller's own composition, since it differs by content kind.
	meta?: React.ReactNode
	// The left rail's own short label: a sibling-list heading ("Alle
	// Dossiers · 4") or a TOC heading ("Inhalt"), reused as the `<summary>`
	// text when the rail collapses below `lg`.
	leftRailLabel: React.ReactNode
	leftRail: React.ReactNode
	// Unset when the page has no "Zum …" rail at all (epic #180's own
	// "omitted sections" rule) — `rightRail` alone decides whether the
	// rail renders, so a caller always sets both together.
	rightRailLabel?: React.ReactNode
	rightRail?: React.ReactNode
	children: React.ReactNode
}

function RailHeading({ children }: { children: React.ReactNode }) {
	return <h2 className="mb-4 text-sm font-medium text-foreground">{children}</h2>
}

// The Inhaltsseite layout (Figma page 5, template B; epic #180 issue #181):
// one shared layout for the Aufsatz, Dossier, Mosaik-Baustein and Ereignis
// pages — a left rail (always navigation: a TOC or a sibling list), the main
// column (Seitenkopf, then the page's own sections) and a right "Zum …"
// rail. From `xl` (1280) the three sit in a row, 240px rails either side of
// the text column — the same width this layout gives the Themen-Weg sidebar
// and Randspalte (ReadingLayout, issues #99, #109), not restated here as an
// arbitrary one-off. At `lg` (1024) the right rail drops below the main
// column (its own aside keeps `lg:col-start-2`, overridden to the third
// column at `xl`). When `rightRail` is unset, the grid drops that third
// `240px` track at `xl` too, instead of reserving it for a rail that never
// renders (epic #180's "sections and rails left out when empty leave no
// gap" criterion) — the main column grows into the freed space instead.
// Below `lg` the left rail collapses into a `<details>`
// disclosure labelled `leftRailLabel`, since Figma draws only that closed
// bar at 768 and 390, not the full list — `<details>` keeps it reachable
// without a Client Component (the Kartei "flat paper" rule also has no
// shadow to spare for a Sheet overlay here, unlike ReadingLayout's
// Themen-Weg Sheet, which Figma draws as a slide-over instead).
function InhaltsseiteLayout({
	eyebrow,
	title,
	lead,
	meta,
	leftRailLabel,
	leftRail,
	rightRailLabel,
	rightRail,
	children,
	className,
	...props
}: InhaltsseiteLayoutProps) {
	return (
		<div
			data-slot="inhaltsseite-layout"
			className={cn(
				'flex flex-col gap-10 px-5 py-10 md:px-6 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-x-12 lg:gap-y-10 lg:px-12 lg:py-14',
				rightRail
					? 'xl:grid-cols-[240px_minmax(0,1fr)_240px]'
					: 'xl:grid-cols-[240px_minmax(0,1fr)]',
				className,
			)}
			{...props}
		>
			<details
				data-slot="inhaltsseite-left-rail-details"
				className="group/rail rounded-lg border border-border lg:hidden"
			>
				<summary className="cursor-pointer list-none rounded-lg px-4 py-3 text-center text-sm font-medium text-foreground group-open/rail:border-b group-open/rail:border-border marker:hidden [&::-webkit-details-marker]:hidden">
					{leftRailLabel}
				</summary>
				<div className="p-4">{leftRail}</div>
			</details>
			<aside data-slot="inhaltsseite-left-rail" className="hidden min-w-0 lg:block">
				<RailHeading>{leftRailLabel}</RailHeading>
				{leftRail}
			</aside>
			<div data-slot="inhaltsseite-content" className="flex min-w-0 flex-col gap-10">
				<div data-slot="inhaltsseite-head" className="flex flex-col gap-4">
					<MonoLabel>{eyebrow}</MonoLabel>
					<h1 className="heading-xl text-foreground">{title}</h1>
					{lead && <Lead>{lead}</Lead>}
					{meta && <div className="flex flex-wrap items-center gap-3">{meta}</div>}
				</div>
				{children}
			</div>
			{rightRail && (
				<aside
					data-slot="inhaltsseite-right-rail"
					className="min-w-0 lg:col-start-2 xl:col-start-3"
				>
					<RailHeading>{rightRailLabel}</RailHeading>
					{rightRail}
				</aside>
			)}
		</div>
	)
}

export { InhaltsseiteLayout }

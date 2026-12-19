import { cn } from 'cn'
import Link from 'next/link'
import type * as React from 'react'

import type { StoppStatus } from '@/components/navigation/stopp'
import { stationIllustrationId, stationStopp } from '@/components/rundgang/station-stopp'
import { Icon } from '@/components/ui/icons'
import { Illustration } from '@/components/ui/illustration'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import type { Rundgang, Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { shortTitleOrTitle } from '@/lib/utils/short-title-or-title'

interface StationsnavigationProps extends React.ComponentProps<'nav'> {
	rundgang: Rundgang
	// The Rundgang's Stationen in route order (station.ts's orderStationen) —
	// the same list the Rundgang-Übersicht's Weg-Leiste gets, so this and
	// that component never derive two different orders for one Rundgang.
	stationen: readonly Station[]
	current: Station
	// Each Station's own "gelesen"/"aktuell"/"offen", by ID (issue #196):
	// read from the reader's stored visits on the client, after hydration
	// (a `use client` wrapper's own job — this component stays presentational
	// and server-renderable). Missing on the server-rendered Erstbesuch
	// markup, where only the current Station is "aktuell" and every other one
	// is "offen" — a true first-time reader's own state, so hydrating into
	// it never changes what they see.
	statuses?: Readonly<Record<string, StoppStatus>>
}

// The Erstbesuch default (issue #196): "aktuell" for the current Station,
// "offen" for every other one — no stored visit can put a Station before it
// out of order, so this never guesses from position the way the old
// "gesehen before the current Station" rule did.
function erstbesuchStatuses(stationen: readonly Station[], currentId: string) {
	return Object.fromEntries(
		stationen.map((station) => [station.id, station.id === currentId ? 'aktuell' : 'offen']),
	) as Record<string, StoppStatus>
}

// Below `lg` (kartei-design-system.md, Layout rules: "Rundgang station
// pages ... the bottom bar keeps only the previous and next buttons, without
// their stop illustrations") the previous/next buttons drop their own
// Illustration — 390 has no room for it beside the two-line label.
function previousItem(rundgang: Rundgang, station: Station) {
	return (
		<Item render={<Link href={station.url} />} variant="outline" className="flex-1">
			<ItemMedia className="hidden size-10 lg:flex">
				<Illustration
					id={stationIllustrationId(station, rundgang)}
					label={shortTitleOrTitle(station)}
				/>
			</ItemMedia>
			<ItemContent>
				<ItemDescription>
					{t('stationsnavigation.previousPosition', { number: station.number })}
				</ItemDescription>
				<ItemTitle>
					<Icon iconName="arrowLeft" className="size-3.5 shrink-0" />
					{shortTitleOrTitle(station)}
				</ItemTitle>
			</ItemContent>
		</Item>
	)
}

function nextItem(rundgang: Rundgang, station: Station) {
	return (
		<Item
			render={<Link href={station.url} />}
			className="flex-1 border-transparent bg-primary text-primary-foreground [a]:hover:bg-primary/80"
		>
			<ItemMedia className="hidden size-10 lg:flex">
				<Illustration
					id={stationIllustrationId(station, rundgang)}
					label={shortTitleOrTitle(station)}
				/>
			</ItemMedia>
			<ItemContent>
				<ItemDescription className="text-primary-foreground/80">
					{t('stationsnavigation.nextPosition', { number: station.number })}
				</ItemDescription>
				<ItemTitle>
					{shortTitleOrTitle(station)}
					<Icon iconName="arrowRight" className="size-3.5 shrink-0" />
				</ItemTitle>
			</ItemContent>
		</Item>
	)
}

// Xenia / Rundgang / Stationsnavigation (Figma 36625:9412, issue #120): a
// Station page's own previous/next — none at either end of the Rundgang
// (station.ts's `lastNumber`/offset already settle where those are) — and,
// from `lg` only (kartei-design-system.md, Breakpoints: "Stationsnavigation"
// switches at `lg`, hidden below it, the same as the Rundgang-Leiste), every
// Stopp of the Rundgang: "gelesen"/"aktuell"/"offen" by `statuses` (issue
// #196), reusing weg-leiste.tsx's own Stopp/Routen-Stopp choice (stationStopp)
// instead of repeating it.
function Stationsnavigation({
	rundgang,
	stationen,
	current,
	statuses,
	className,
	...props
}: StationsnavigationProps) {
	const index = stationen.findIndex((station) => station.id === current.id)
	const previous = index > 0 ? stationen[index - 1] : undefined
	const next = index !== -1 && index < stationen.length - 1 ? stationen[index + 1] : undefined
	const resolvedStatuses = statuses ?? erstbesuchStatuses(stationen, current.id)

	return (
		<nav
			data-slot="stationsnavigation"
			aria-label={t('stationsnavigation.label')}
			className={cn(
				'flex items-stretch gap-4 border-t border-border px-5 py-4 lg:items-center lg:px-24',
				className,
			)}
			{...props}
		>
			{previous ? previousItem(rundgang, previous) : <div className="flex-1" />}
			<div className="hidden items-center gap-2 lg:flex">
				{stationen.map((station) => stationStopp(station, resolvedStatuses[station.id]))}
			</div>
			{next ? nextItem(rundgang, next) : <div className="flex-1" />}
		</nav>
	)
}

export { Stationsnavigation }

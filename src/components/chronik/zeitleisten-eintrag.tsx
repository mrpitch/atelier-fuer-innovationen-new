import { cn } from 'cn'
import Link from 'next/link'
import type * as React from 'react'

import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'

interface ChronikZeitleistenEintragProps extends React.ComponentProps<'li'> {
	// Set only on the first item of a `jahr` (ChronikTimeline's own grouping):
	// the year label shows once per year (epic #180 user story 30), not once
	// per entry — a repeat still reserves the Desktop year column's width, so
	// the dot-and-line stays aligned with every entry below it.
	jahr?: number
	typ: string
	meta: string
	title: string
	text: string
	action?: { label: string; href: string }
	// The timeline's own last entry draws no connecting line below its dot
	// (epic #180 user story 33, "the timeline ends cleanly").
	isLast?: boolean
}

// Xenia / Chronik / Zeitleisten-Eintrag (component set 36793:17116; Desktop
// 36611:8446, Mobile 36793:17103; epic #180 issue #187): one row of the
// Chronik's "Meilensteine" timeline — a year, a dot-and-line, its type
// Badge, meta line, title, text and an optional button. One component
// renders both breakpoints, switching at `md` (Figma's own Desktop/Mobile
// split): the year sits in its own column beside the dot-and-line at `md`
// and up, and above the Badge row, inside the content column, below it —
// the dot-and-line itself stays the same column in both.
function ChronikZeitleistenEintrag({
	jahr,
	typ,
	meta,
	title,
	text,
	action,
	isLast,
	className,
	...props
}: ChronikZeitleistenEintragProps) {
	return (
		<li
			data-slot="chronik-zeitleisten-eintrag"
			className={cn('flex gap-4 md:gap-6', className)}
			{...props}
		>
			<span
				className="hidden shrink-0 pt-1 font-heading text-4xl text-muted-foreground md:block md:w-36"
				aria-hidden={jahr === undefined ? true : undefined}
			>
				{jahr}
			</span>
			<div className="flex w-3 shrink-0 flex-col items-center">
				<span className="mt-2 size-3 shrink-0 rounded-full bg-primary" />
				{!isLast && <span className="w-px flex-1 bg-border" />}
			</div>
			<div className={cn('flex flex-1 flex-col gap-2.5 pb-10 md:pb-12', isLast && 'pb-0 md:pb-0')}>
				{jahr !== undefined && (
					<span className="font-heading text-4xl text-muted-foreground md:hidden">{jahr}</span>
				)}
				<div className="flex flex-wrap items-center gap-2.5">
					<Badge variant="outline">{typ}</Badge>
					<span className="font-mono text-xs text-muted-foreground">{meta}</span>
				</div>
				<p className="heading-sm text-foreground">{title}</p>
				<p className="font-serif text-base text-muted-foreground">{text}</p>
				{action && (
					<Link
						href={action.href}
						className={cn(buttonVariants({ variant: 'outline', size: 'xs' }), 'self-start')}
					>
						{action.label}
					</Link>
				)}
			</div>
		</li>
	)
}

export { ChronikZeitleistenEintrag }

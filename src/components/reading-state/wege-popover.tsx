'use client'

import { cn } from 'cn'
import Link from 'next/link'
import type * as React from 'react'
import { useState } from 'react'

import type { Eintrag } from '@/components/reading-state/wiederkehr-eintraege'
import { Icon } from '@/components/ui/icons'
import { MonoLabel } from '@/components/ui/mono-label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { t } from '@/lib/dictionary'

interface WegePopoverProps {
	eintraege: readonly Eintrag[]
	// The trigger's own content and classes: the header's "Ihre Wege" and the
	// hero's "Weitere Wege" both open this list with their own look.
	children: React.ReactNode
	triggerClassName?: string
	align?: 'start' | 'center' | 'end'
}

// The list behind "Ihre Wege" (header) and "Weitere Wege" (hero): one row per
// started Rundgang or Themen-Weg, each a link that resumes it, with its
// Progress and when the reader was last there. Closes on following a link,
// since a client-side navigation leaves the popover mounted.
function WegePopover({ eintraege, children, triggerClassName, align = 'end' }: WegePopoverProps) {
	const [open, setOpen] = useState(false)

	function handleOpenChange(next: boolean) {
		setOpen(next)
	}

	function handleNavigate() {
		setOpen(false)
	}

	return (
		<Popover open={open} onOpenChange={handleOpenChange}>
			<PopoverTrigger className={cn(triggerClassName)}>{children}</PopoverTrigger>
			<PopoverContent align={align} sideOffset={8} className="sm:w-80">
				<MonoLabel className="block px-2 pt-1 pb-2">{t('wiederkehr.menu.heading')}</MonoLabel>
				<ul className="flex flex-col">
					{eintraege.map((eintrag) => (
						<li key={eintrag.key}>
							<Link
								href={eintrag.actionHref}
								onClick={handleNavigate}
								className="flex flex-col gap-1.5 rounded-md px-2 py-2.5 hover:bg-muted"
							>
								<span className="flex items-baseline justify-between gap-3">
									<span className="text-sm font-medium text-foreground">{eintrag.titel}</span>
									<span className="flex shrink-0 items-center gap-1 text-xs text-primary">
										{eintrag.actionLabel}
										<Icon iconName="arrowRight" className="size-3" />
									</span>
								</span>
								<span className="text-xs text-muted-foreground">{eintrag.beschreibung}</span>
								<Progress value={eintrag.fortschritt.aktuell} max={eintrag.fortschritt.gesamt} />
							</Link>
						</li>
					))}
				</ul>
			</PopoverContent>
		</Popover>
	)
}

export { WegePopover }

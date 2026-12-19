import { cn } from 'cn'
import Link from 'next/link'
import type * as React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/components/ui/icons'
import { Illustration } from '@/components/ui/illustration'
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from '@/components/ui/item'
import { t } from '@/lib/dictionary'

import type { StationGangart } from './gangarten'

interface StationGangartSwitchProps extends React.ComponentProps<'div'> {
	readonly gangart: StationGangart
}

// The Station page's Gangart switch (Figma T06, issue #121): a plain kit
// `Item` (illustration, title, "Gangart wechseln" description and one
// action) into the Ort's own Lesen Gangart, plus the link back to the Ort
// itself — not the same Figma component as the Viertel/Zentrum pages'
// Gangart-Karte (a Card with badge, primary/secondary actions and an
// optional previous/next row), so it gets its own component rather than
// reusing GangartKarte (issue #142). `aktion` is undefined wherever
// buildStationGangart's own helpers are undefined (no Leitthema, or — a
// Viertel only — no Kapitel of its own yet; see rundgang/gangarten.ts); the
// Ort link always renders.
function StationGangartSwitch({ gangart, className, ...props }: StationGangartSwitchProps) {
	return (
		<div
			data-slot="station-gangart-switch"
			className={cn('flex flex-col items-start gap-4', className)}
			{...props}
		>
			{gangart.aktion && (
				<Item variant="outline">
					<ItemMedia>
						<Illustration
							id={gangart.aktion.illustrationId}
							label={gangart.aktion.illustrationLabel}
						/>
					</ItemMedia>
					<ItemContent>
						<ItemTitle>{gangart.aktion.title}</ItemTitle>
						<ItemDescription>{t('stationGangartSwitch.wechseln')}</ItemDescription>
					</ItemContent>
					<ItemActions>
						<Link
							href={gangart.aktion.aktionHref}
							className={buttonVariants({ variant: 'secondary', size: 'sm' })}
						>
							{gangart.aktion.aktionLabel}
							<Icon iconName="arrowRight" data-icon="inline-end" />
						</Link>
					</ItemActions>
				</Item>
			)}
			<Link href={gangart.erkundenHref} className={buttonVariants({ variant: 'link', size: 'sm' })}>
				{gangart.erkundenLabel}
				<Icon iconName="arrowRight" data-icon="inline-end" />
			</Link>
		</div>
	)
}

export { StationGangartSwitch }

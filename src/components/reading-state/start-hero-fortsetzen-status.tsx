'use client'

import Link from 'next/link'
import type * as React from 'react'

import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/components/ui/icons'
import { Progress } from '@/components/ui/progress'
import { t } from '@/lib/dictionary'

import { WegePopover } from './wege-popover'
import { useWiederkehrEintraege, type WiederkehrDaten } from './wiederkehr-eintraege'

interface StartHeroFortsetzenStatusProps {
	daten: WiederkehrDaten
	// The Erstbesuch actions ("Rundgang starten", "Zum Stadtplan"), shown until
	// the reader's visits are known and whenever there is no Lesezeichen.
	erstbesuchActions: React.ReactNode
	// "Zum Stadtplan", which stays beside the resume button.
	stadtplanAction: React.ReactNode
}

// The Startseite hero's actions for a returning reader: the primary button
// resumes the newest Lesezeichen, a Progress line and one caption line say
// where, and "Weitere Wege" opens the others. It replaces the "Willkommen
// zurück" band that sat above the hero and pushed it below the fold.
function StartHeroFortsetzenStatus({
	daten,
	erstbesuchActions,
	stadtplanAction,
}: StartHeroFortsetzenStatusProps) {
	const eintraege = useWiederkehrEintraege(daten)
	const [neueste, ...weitere] = eintraege ?? []
	if (!neueste) return erstbesuchActions

	return (
		<div className="flex w-full flex-col items-center gap-3 lg:items-start">
			<div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
				<Link href={neueste.actionHref} className={buttonVariants({ variant: 'default' })}>
					{neueste.actionLabel}
					<Icon iconName="arrowRight" data-icon="inline-end" />
				</Link>
				{stadtplanAction}
			</div>
			<div className="flex w-full max-w-sm flex-col gap-1.5">
				<Progress value={neueste.fortschritt.aktuell} max={neueste.fortschritt.gesamt} />
				<p className="text-sm text-muted-foreground">
					{t('wiederkehr.hero.caption', {
						titel: neueste.titel,
						beschreibung: neueste.beschreibung,
					})}
				</p>
				{weitere.length > 0 && (
					<WegePopover
						eintraege={weitere}
						align="start"
						triggerClassName={buttonVariants({
							variant: 'ghost',
							size: 'sm',
							className: '-ml-2 self-start text-primary',
						})}
					>
						{t('wiederkehr.weitereWege')}
						<Badge aria-label={t('wiederkehr.menu.anzahl', { count: weitere.length })}>
							{weitere.length}
						</Badge>
					</WegePopover>
				)}
			</div>
		</div>
	)
}

export { StartHeroFortsetzenStatus }

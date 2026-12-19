import { cn } from 'cn'
import type * as React from 'react'

import { SteckbriefFakt } from '@/components/ui/steckbrief-fakt'
import type { ViertelSteckbrief } from '@/lib/content'
import { t } from '@/lib/dictionary'

interface SteckbriefProps extends React.ComponentProps<'dl'> {
	steckbrief: ViertelSteckbrief
}

// Xenia / Stadt / Steckbrief (Figma component set 36625:9038): the four
// Steckbrief-Fakten (issue #28) in a row from `lg`, stacked on mobile and
// tablet (the set's own Desktop/Mobile variants) — the same 1024px switch
// the Ortsleiste and Ebenen-Leiste use on this page, so four Fakten never
// crowd a 768px column — the Leitsatz moved into the Bild-Hero as its Zitat
// (issue #96), so this component now holds only the facts.
function Steckbrief({ steckbrief, className, ...props }: SteckbriefProps) {
	return (
		<dl
			data-slot="steckbrief"
			className={cn('grid grid-cols-1 gap-6 lg:grid-cols-4 lg:gap-10', className)}
			{...props}
		>
			<SteckbriefFakt
				label={t('viertel.steckbrief.prozessansatz')}
				wert={steckbrief.prozessansatz}
			/>
			<SteckbriefFakt label={t('viertel.steckbrief.bauform')} wert={steckbrief.bauform} />
			<SteckbriefFakt
				label={t('viertel.steckbrief.prozessdokument')}
				wert={steckbrief.prozessdokument}
			/>
			{steckbrief.imStadtzentrum ? (
				<SteckbriefFakt
					label={t('viertel.steckbrief.imStadtzentrum')}
					wert={steckbrief.imStadtzentrum}
				/>
			) : null}
		</dl>
	)
}

export { Steckbrief }

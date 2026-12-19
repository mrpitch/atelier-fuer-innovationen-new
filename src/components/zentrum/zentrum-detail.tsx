import Link from 'next/link'
import type * as React from 'react'

import { Ortsleiste } from '@/components/navigation/ortsleiste'
import { WegeSection } from '@/components/stadt/wege-section'
import { WeiterImStadtplan } from '@/components/stadt/weiter-im-stadtplan'
import { BildHero } from '@/components/ui/bild-hero'
import { bildHeroIllustrationSize } from '@/components/ui/bild-hero-illustration-size'
import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/components/ui/icons'
import { Illustration } from '@/components/ui/illustration'
import { buildSchauenGangart } from '@/components/viertel/gangarten'
import type { Zentrum } from '@/lib/content'
import { contentGraph } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { bodyImageComponents } from '@/mdx-components'

import { buildZentrumLesenGangart } from './gangarten'

interface ZentrumDetailProps extends React.ComponentProps<'div'> {
	zentrum: Zentrum
	locale?: string
}

// Where "Wege vom Zentrum aus ↓" in the Bild-Hero scrolls to: the Wege
// section below, the same anchor pattern viertel-detail.tsx's own
// WEGE_ANCHOR uses (issue #96's notes).
const WEGE_ANCHOR = 'wege-vom-zentrum-aus'

// The Zentrum's own page content (issue #98): the Viertel composition (Figma
// T02, since Figma draws no dedicated Zentrum screen) minus its Steckbrief
// and "Mehr aus dem Viertel" — Bild-Hero, Weg-Leiste with its Schauen and
// Lesen Gangart-Karten, and "Weiter im Stadtplan" — shared between the
// Zentrum's dedicated German route and the catch-all route's localized
// rendering (issue #36). Unlike a Viertel, the Zentrum has no Kapitel, so its
// Lesen Gangart-Karte is the Leitthema's own "Einführung" instead
// (zentrum/gangarten.ts), and its hero has no Thema badge or Kapitel button.
async function ZentrumDetail({ zentrum, locale, ...props }: ZentrumDetailProps) {
	const graph = contentGraph()
	const Body = await graph.getBody(zentrum.id, locale)
	const schauenGangart = buildSchauenGangart(graph, zentrum)
	const lesenGangart = buildZentrumLesenGangart(graph)
	const schauenRundgang = graph.getSchauenRundgang(zentrum.id)
	const schauenStationen = schauenRundgang
		? graph.getStationenByRundgang(schauenRundgang.id)
		: undefined
	const [ersteViertel] = graph.viertel
	const letzteViertel = graph.viertel.at(-1)

	return (
		<div data-slot="zentrum-detail" {...props}>
			<Ortsleiste
				breadcrumbs={graph.getBreadcrumbs(zentrum.id)}
				previous={graph.getPrevious(zentrum.id)}
				next={graph.getNext(zentrum.id)}
			/>
			<BildHero
				eyebrow={t('stadt.hub.zentrumNummer')}
				title={zentrum.title}
				illustration={
					<Illustration
						id={zentrum.id}
						label={zentrum.title}
						className={bildHeroIllustrationSize}
					/>
				}
				actions={
					<Link href={`#${WEGE_ANCHOR}`} className={buttonVariants({ variant: 'ghost' })}>
						{t('zentrum.heroWegeAction')}
						<Icon iconName="arrowDown" data-icon="inline-end" />
					</Link>
				}
			>
				<Body components={bodyImageComponents(zentrum.id)} />
			</BildHero>

			<WegeSection
				anchor={WEGE_ANCHOR}
				tagline={t('zentrum.wege.tagline')}
				viertel={graph.viertel}
				zentrum={graph.zentrum}
				aktuellId={zentrum.id}
				schauenGangart={schauenGangart}
				schauenStationen={schauenStationen}
				lesenGangart={lesenGangart}
				kapitel={graph.kapitel}
			/>

			<WeiterImStadtplan
				viertel={graph.viertel}
				zentrum={graph.zentrum}
				aktuellId={zentrum.id}
				title={t('zentrum.weiterTitle')}
				previous={letzteViertel}
				next={ersteViertel}
			/>
		</div>
	)
}

export { ZentrumDetail }

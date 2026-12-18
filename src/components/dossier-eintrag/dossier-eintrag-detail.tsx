import type * as React from 'react'

import { InhaltsseiteLayout } from '@/components/navigation/inhaltsseite-layout'
import { Ortsleiste } from '@/components/navigation/ortsleiste'
import { RailCard } from '@/components/navigation/rail-card'
import { Badge } from '@/components/ui/badge'
import { RichText } from '@/components/ui/rich-text'
import type { DossierEintrag } from '@/lib/content'
import { contentGraph } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { formatTwoDigits } from '@/lib/utils/format-two-digits'
import { bodyImageComponents } from '@/mdx-components'

interface DossierEintragDetailProps extends React.ComponentProps<'div'> {
	eintrag: DossierEintrag
	locale?: string
}

// The Dossier-Eintrag page (issue #230): the Inhaltsseite layout a Dossier's
// own page already uses, with its own body, the Eintrag's `typ` Badge and
// optional Quelle/minuten as meta, and one right rail card back to its
// Dossier — the "Eintrag → Dossier" link the Dossier's own "Inhalt des
// Dossiers" list (dossier-detail.tsx) already makes the other way.
// Breadcrumbs and previous/next (Ortsleiste, trail.ts) walk this Dossier's
// own Dossier-Einträge, the same split a Station's page makes for its own
// Rundgang.
async function DossierEintragDetail({ eintrag, locale, ...props }: DossierEintragDetailProps) {
	const graph = contentGraph()
	const Body = await graph.getBody(eintrag.id, locale)
	const dossier = graph.getDossier(eintrag.dossierId)
	if (!dossier) {
		throw new Error(`DossierEintragDetail: unknown Dossier ID: ${eintrag.dossierId}`)
	}

	const meta = (
		<>
			<Badge variant="outline">{eintrag.typ}</Badge>
			{eintrag.minuten !== undefined && (
				<span className="font-mono text-xs text-muted-foreground">
					{t('dossier.minuten', { n: eintrag.minuten })}
				</span>
			)}
		</>
	)

	return (
		<div data-slot="dossier-eintrag-detail" {...props}>
			<Ortsleiste
				breadcrumbs={graph.getBreadcrumbs(eintrag.id)}
				previous={graph.getPrevious(eintrag.id)}
				next={graph.getNext(eintrag.id)}
			/>
			<InhaltsseiteLayout
				eyebrow={t('dossierEintrag.eyebrow', {
					number: formatTwoDigits(eintrag.number),
					dossierTitle: dossier.title,
				})}
				title={eintrag.title}
				lead={eintrag.quelle && t('dossier.quelle', { quelle: eintrag.quelle })}
				meta={meta}
				rightRailLabel={t('dossierEintrag.rightRailLabel')}
				rightRail={
					<ul className="flex flex-col gap-2">
						<RailCard
							href={dossier.url}
							title={dossier.title}
							description={t('dossier.eyebrow', {
								number: formatTwoDigits(dossier.number),
								typ: dossier.typ,
								zeitraum: dossier.zeitraum,
							})}
						/>
					</ul>
				}
			>
				<RichText>
					<Body components={bodyImageComponents(eintrag.id)} />
				</RichText>
			</InhaltsseiteLayout>
		</div>
	)
}

export { DossierEintragDetail }

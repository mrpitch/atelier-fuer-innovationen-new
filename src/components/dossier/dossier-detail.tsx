import Link from 'next/link'
import type * as React from 'react'

import { InhaltsseiteLayout } from '@/components/navigation/inhaltsseite-layout'
import { Ortsleiste } from '@/components/navigation/ortsleiste'
import { RailCard } from '@/components/navigation/rail-card'
import { RailHeading } from '@/components/navigation/rail-heading'
import { Badge } from '@/components/ui/badge'
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import { Lead } from '@/components/ui/lead'
import { RichText } from '@/components/ui/rich-text'
import type { Dossier, DossierEintrag } from '@/lib/content'
import { contentGraph, shortTitleOrTitle } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { displayUrl } from '@/lib/utils/display-url'
import { formatTwoDigits } from '@/lib/utils/format-two-digits'
import { bodyImageComponents } from '@/mdx-components'

interface DossierDetailProps extends React.ComponentProps<'div'> {
	dossier: Dossier
	locale?: string
}

function DossierSiblingList({
	dossiers,
	currentId,
}: {
	dossiers: readonly Dossier[]
	currentId: string
}) {
	return (
		<ul className="flex flex-col gap-1">
			{dossiers.map((sibling) => (
				<li key={sibling.id}>
					<Item
						render={<Link href={sibling.url} />}
						variant={sibling.id === currentId ? 'muted' : 'default'}
						size="xs"
					>
						<ItemTitle>
							{t('dossier.siblingLabel', {
								number: formatTwoDigits(sibling.number),
								title: shortTitleOrTitle(sibling),
							})}
						</ItemTitle>
					</Item>
				</li>
			))}
		</ul>
	)
}

interface ZumDossierCard {
	key: string
	titel: string
	text: string
	href: string
}

function ZumDossierRail({ items }: { items: readonly ZumDossierCard[] }) {
	return (
		<ul className="flex flex-col gap-2">
			{items.map((item) => (
				<RailCard key={item.key} href={item.href} title={item.titel} description={item.text} />
			))}
		</ul>
	)
}

// Links to the Eintrag's own page (issue #230: every Dossier-Eintrag is its
// own page now, reachable from here).
function DossierInhaltItem({ eintrag }: { eintrag: DossierEintrag }) {
	return (
		<li>
			<Item render={<Link href={eintrag.url} />} variant="outline">
				<ItemContent>
					<div className="flex items-start gap-4">
						<span className="shrink-0 font-heading text-2xl text-muted-foreground">
							{formatTwoDigits(eintrag.number)}
						</span>
						<div className="flex flex-col gap-1">
							<ItemTitle>{eintrag.title}</ItemTitle>
							{eintrag.quelle && (
								<ItemDescription>{t('dossier.quelle', { quelle: eintrag.quelle })}</ItemDescription>
							)}
						</div>
					</div>
				</ItemContent>
				<ItemActions>
					<Badge variant="outline">{eintrag.typ}</Badge>
					{eintrag.minuten !== undefined && (
						<span className="font-mono text-xs text-muted-foreground">
							{t('dossier.minuten', { n: eintrag.minuten })}
						</span>
					)}
				</ItemActions>
			</Item>
		</li>
	)
}

// The Dossier page (Figma template B, Inhaltsseite; epic #180 issue #184):
// InhaltsseiteLayout (issue #181) filled with a Dossier's own Seitenkopf
// (eyebrow, title, lead, the "Einleitung der Redaktion" Badge plus Umfang),
// body, Zitate as Leads, the "Inhalt des Dossiers" section, a left rail of
// every Dossier and a right "Zum Dossier" rail. The right rail's Chronik and
// "Im Original" cards each render only when the Dossier sets the reference
// they come from (epic #180 user story 20); with neither set, the whole
// rail is left out, the same way InhaltsseiteLayout leaves its `xl` column
// unreserved for it (issue #181).
async function DossierDetail({ dossier, locale, ...props }: DossierDetailProps) {
	const graph = contentGraph()
	const Body = await graph.getBody(dossier.id, locale)
	const ereignis = dossier.ereignisId ? graph.getEreignis(dossier.ereignisId) : undefined

	const rightRailItems: ZumDossierCard[] = []
	if (ereignis) {
		rightRailItems.push({
			key: 'ereignis',
			titel: t('dossier.chronikCardTitle'),
			text: t('dossier.chronikCardMeta', { jahr: ereignis.jahr, typ: ereignis.typ }),
			href: ereignis.url,
		})
	}
	if (dossier.originalUrl) {
		rightRailItems.push({
			key: 'original',
			titel: t('dossier.originalCardTitle'),
			text: displayUrl(dossier.originalUrl),
			href: dossier.originalUrl,
		})
	}

	const meta = (
		<>
			<Badge variant="outline">{t('dossier.einleitung')}</Badge>
			<span className="font-mono text-xs text-muted-foreground">{dossier.umfang}</span>
		</>
	)

	return (
		<div data-slot="dossier-detail" {...props}>
			<Ortsleiste
				breadcrumbs={graph.getBreadcrumbs(dossier.id)}
				previous={graph.getPrevious(dossier.id)}
				next={graph.getNext(dossier.id)}
			/>
			<InhaltsseiteLayout
				eyebrow={t('dossier.eyebrow', {
					number: formatTwoDigits(dossier.number),
					typ: dossier.typ,
					zeitraum: dossier.zeitraum,
				})}
				title={dossier.title}
				lead={dossier.description}
				meta={meta}
				leftRailLabel={t('dossier.leftRailLabel', { count: graph.dossiers.length })}
				leftRail={<DossierSiblingList dossiers={graph.dossiers} currentId={dossier.id} />}
				rightRailLabel={rightRailItems.length > 0 ? t('dossier.rightRailLabel') : undefined}
				rightRail={
					rightRailItems.length > 0 ? <ZumDossierRail items={rightRailItems} /> : undefined
				}
			>
				<RichText>
					<Body components={bodyImageComponents(dossier.id)} />
				</RichText>
				{dossier.zitate && dossier.zitate.length > 0 && (
					<div className="flex flex-col gap-4">
						{dossier.zitate.map((zitat) => (
							<Lead key={zitat}>{zitat}</Lead>
						))}
					</div>
				)}
				<section>
					{/* Figma's own "Inhalt des Dossiers" label (36757:11070) sits in
					    sentence case, not the uppercase MonoLabel eyebrow treatment —
					    the same plain heading style InhaltsseiteLayout's own rail
					    headings use (issue #181), reused directly (issue #185). */}
					<RailHeading>{t('dossier.inhaltHeading')}</RailHeading>
					<ul className="flex flex-col gap-3">
						{dossier.inhalt.map((eintrag) => (
							<DossierInhaltItem key={eintrag.number} eintrag={eintrag} />
						))}
					</ul>
				</section>
			</InhaltsseiteLayout>
		</div>
	)
}

export { DossierDetail }

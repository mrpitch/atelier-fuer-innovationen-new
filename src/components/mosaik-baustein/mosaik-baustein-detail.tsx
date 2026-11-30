import Link from 'next/link'
import type * as React from 'react'

import { InhaltsseiteLayout } from '@/components/navigation/inhaltsseite-layout'
import { Ortsleiste } from '@/components/navigation/ortsleiste'
import { RailHeading } from '@/components/navigation/rail-heading'
import { Illustration } from '@/components/ui/illustration'
import {
	decorativeCta,
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from '@/components/ui/item'
import type { Abschnitt, MosaikBaustein } from '@/lib/content'
import { contentGraph, shortTitleOrTitle } from '@/lib/content'
import { pluralForm, t } from '@/lib/dictionary'
import { formatTwoDigits } from '@/lib/utils/format-two-digits'

interface MosaikBausteinDetailProps extends React.ComponentProps<'div'> {
	mosaikBaustein: MosaikBaustein
	locale?: string
}

function MosaikBausteinSiblingList({
	mosaikBausteine,
	currentId,
}: {
	mosaikBausteine: readonly MosaikBaustein[]
	currentId: string
}) {
	return (
		<ul className="flex flex-col gap-1">
			{mosaikBausteine.map((sibling) => (
				<li key={sibling.id}>
					<Item
						render={<Link href={sibling.url} />}
						variant={sibling.id === currentId ? 'muted' : 'default'}
						size="xs"
					>
						<ItemTitle>
							{t('mosaikBaustein.siblingLabel', {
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

// An Abschnitt's own label within the Bausteine section (issue #185: "Baustein
// 4_3 · XENARIO 64/96"), derived per Abschnitt — not the Mosaik-Baustein's own
// `label` (mosaik-baustein.ts), which is one value for the whole document and
// only ever reflects its first named Abschnitt's Kapitel. An Abschnitt
// spanning a different Kapitel than that first one still gets its own correct
// label here, the same digits its own `number` already carries ("4.3"), with
// "_" instead of "." so the two are never confused (mosaik-baustein.ts's own
// comment on the document-level label).
function abschnittBausteinLabel(abschnitt: Abschnitt): string {
	return abschnitt.number.replace('.', '_')
}

function BausteinItem({
	abschnitt,
	viertel,
	quelle,
}: {
	abschnitt: Abschnitt
	viertel: { id: string; title: string }
	quelle: string
}) {
	return (
		<li>
			<Item render={<Link href={abschnitt.url} />} variant="outline">
				<ItemMedia>
					<Illustration id={viertel.id} label={viertel.title} />
				</ItemMedia>
				<ItemContent>
					<ItemTitle>{abschnitt.title}</ItemTitle>
					<ItemDescription>
						{t('mosaikBaustein.itemMeta', {
							text: abschnitt.description,
							label: abschnittBausteinLabel(abschnitt),
							quelle,
						})}
					</ItemDescription>
				</ItemContent>
				{decorativeCta('outline', t('mosaikBaustein.itemAction', { number: abschnitt.number }))}
			</Item>
		</li>
	)
}

// The Mosaik-Baustein page (Figma template B, Inhaltsseite; epic #180 issue
// #185): InhaltsseiteLayout filled with a Mosaik-Baustein's own Seitenkopf
// (eyebrow, title, lead), the "Bausteine" section (one Item per named
// Abschnitt, each with its own Viertel illustration and per-Abschnitt label —
// Figma shows no separate body paragraph for this template, unlike Dossier
// and Ereignis), a left rail of every Mosaik-Baustein and a right "Zum
// Baustein" rail linking the Leitthema's own page, the Themen-Weg that joins
// every Abschnitt a Mosaik-Baustein names (user story 23). The right rail is
// left out entirely without a published Leitthema (epic #180's own "sections
// and rails left out when empty leave no gap" criterion).
function MosaikBausteinDetail({
	mosaikBaustein,
	locale: _locale,
	...props
}: MosaikBausteinDetailProps) {
	const graph = contentGraph()
	const { leitthema } = graph

	const abschnittItems = mosaikBaustein.abschnittIds.map((id) => {
		const abschnitt = graph.getAbschnitt(id)
		if (!abschnitt) {
			throw new Error(`MosaikBausteinDetail: unknown Abschnitt ID: ${id}`)
		}
		const kapitel = graph.getKapitel(abschnitt.kapitelId)
		if (!kapitel) {
			throw new Error(`MosaikBausteinDetail: unknown Kapitel ID: ${abschnitt.kapitelId}`)
		}
		const viertel = graph.getViertelOfKapitel(kapitel)
		return { abschnitt, viertel }
	})

	return (
		<div data-slot="mosaik-baustein-detail" {...props}>
			<Ortsleiste
				breadcrumbs={graph.getBreadcrumbs(mosaikBaustein.id)}
				previous={graph.getPrevious(mosaikBaustein.id)}
				next={graph.getNext(mosaikBaustein.id)}
			/>
			<InhaltsseiteLayout
				eyebrow={t('mosaikBaustein.eyebrow', { number: formatTwoDigits(mosaikBaustein.number) })}
				title={mosaikBaustein.title}
				lead={mosaikBaustein.description}
				leftRailLabel={t('mosaikBaustein.leftRailLabel', { count: graph.mosaikBausteine.length })}
				leftRail={
					<MosaikBausteinSiblingList
						mosaikBausteine={graph.mosaikBausteine}
						currentId={mosaikBaustein.id}
					/>
				}
				rightRailLabel={leitthema ? t('mosaikBaustein.rightRailLabel') : undefined}
				rightRail={
					leitthema ? (
						<ul className="flex flex-col gap-2">
							<li>
								<Item render={<Link href={leitthema.url} />} variant="outline" size="xs">
									<ItemContent>
										<ItemTitle>{shortTitleOrTitle(leitthema)}</ItemTitle>
										<ItemDescription>
											{t(
												pluralForm(mosaikBaustein.abschnittIds.length) === 'one'
													? 'mosaikBaustein.rightRail.description.one'
													: 'mosaikBaustein.rightRail.description.other',
												{ n: mosaikBaustein.abschnittIds.length },
											)}
										</ItemDescription>
									</ItemContent>
								</Item>
							</li>
						</ul>
					) : undefined
				}
			>
				<section data-slot="bausteine">
					<RailHeading>{t('mosaikBaustein.bausteineHeading')}</RailHeading>
					<ul className="flex flex-col gap-3">
						{abschnittItems.map(({ abschnitt, viertel }) => (
							<BausteinItem
								key={abschnitt.id}
								abschnitt={abschnitt}
								viertel={viertel}
								quelle={mosaikBaustein.quelle}
							/>
						))}
					</ul>
				</section>
			</InhaltsseiteLayout>
		</div>
	)
}

export { MosaikBausteinDetail }

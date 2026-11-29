import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type * as React from 'react'

import { BibliothekEintrag } from '@/components/bibliothek/eintrag'
import { BibliothekListenEintrag } from '@/components/bibliothek/listen-eintrag'
import { SiteShell } from '@/components/layout/site-shell'
import { InhaltsseiteLayout } from '@/components/navigation/inhaltsseite-layout'
import { Ortsleiste } from '@/components/navigation/ortsleiste'
import { Badge } from '@/components/ui/badge'
import { Item, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import { RichText } from '@/components/ui/rich-text'
import type { NavigationLink } from '@/lib/content'

// Issue #181's own fixture page: the Inhaltsseite layout (Figma template B)
// with Bibliothek / Eintrag and Bibliothek / Listen-Eintrag, demonstrated
// against both reference frames the issue names (Dossier 36757:11070,
// Aufsatz 36756:9829) — the real Dossier and Aufsatz pages are later slices
// of epic #180 (tickets "5. Dossier page", "4. Aufsatz page"), so this route
// stays decoupled from real content on purpose, with made-up copy that
// mirrors the Figma frames' own placeholder text.
//
// Every route under /vorschau/* (scripts/pages-check.mts) is this kind of
// dev-preview fixture, not content, so it's exempt from the sitemap and
// Open Graph rule every other page follows: a static export needs at least
// one generateStaticParams() entry per dynamic segment ("at least one route
// must be generated"), so, unlike a Draft document, this route can't shrink
// to zero built pages in production — it always builds every variant below.
const VARIANTS = ['dossier', 'aufsatz', 'aufsatz-ohne-zum-rail'] as const
type Variant = (typeof VARIANTS)[number]

export function generateStaticParams() {
	return VARIANTS.map((variant) => ({ variant }))
}

export const dynamicParams = false

export const metadata: Metadata = {
	title: 'Inhaltsseite-Vorschau',
	robots: { index: false, follow: false },
}

const fakeBreadcrumbs: Record<Variant, NavigationLink[]> = {
	dossier: [
		{ id: 'bibliothek', url: '#', title: 'Bibliothek' },
		{ id: 'bibliothek-dossiers', url: '#', title: 'Dossiers' },
	],
	aufsatz: [
		{ id: 'bibliothek', url: '#', title: 'Bibliothek' },
		{ id: 'bibliothek-aufsaetze', url: '#', title: 'Aufsätze' },
	],
	'aufsatz-ohne-zum-rail': [
		{ id: 'bibliothek', url: '#', title: 'Bibliothek' },
		{ id: 'bibliothek-aufsaetze', url: '#', title: 'Aufsätze' },
	],
}

const fakeNext: Record<Variant, NavigationLink> = {
	dossier: { id: 'dossier-2', url: '#', title: 'Xenia in Telepolis ’95' },
	aufsatz: { id: 'aufsatz-2', url: '#', title: 'Nächster Aufsatz' },
	'aufsatz-ohne-zum-rail': { id: 'aufsatz-2', url: '#', title: 'Nächster Aufsatz' },
}

const dossierSiblings = [
	{ id: '01', titel: '01 · Xenia auf der CeBIT ’95', active: true },
	{ id: '02', titel: '02 · Xenia in Telepolis ’95', active: false },
	{ id: '03', titel: '03 · Die Polis als Leitbild', active: false },
	{ id: '04', titel: '04 · Xenia im Spiegel der Presse', active: false },
]

const aufsatzToc = [
	{ id: 'schauen', titel: 'Schauen, Lernen und Phantasie entwickeln', active: true },
	{ id: 'wagen', titel: 'Etwas völlig Neues wagen', active: false },
	{ id: 'vergangenheit', titel: 'Aus der Vergangenheit lernen', active: false },
]

const dossierZumRail = [
	{ titel: 'In der Chronik', text: '1995 · Ausstellungen' },
	{ titel: 'Im Original', text: 'xeniapolis.de/ins/cebit0.html' },
]

const aufsatzZumRail = [
	{ titel: 'Viertel 03 · Kontexte', text: 'Hier ist der Aufsatz verortet' },
	{ titel: 'Cities of Knowledge', text: 'Englische Fassung' },
	{ titel: 'Im Original', text: 'xeniapolis.de/ins/aufstz05.html' },
]

const einleitungBadge = 'Einleitung der Redaktion'
const dossierUmfang = '6 Originalseiten · 2 Presseartikel · ca. 20 Min.'
const aufsatzByline = 'Helmut Volkmann, München'

const bodyParagraphs = [
	'Im März 1995 stand auf der Messe der schnelllebigsten Ware ein Exot: keine Bildschirme, keine Produkte – sondern eine Stadt aus Ideen.',
	'Die Reaktionen reichten laut Originalbericht von Skepsis und Erstaunen über Überraschung bis zu Begeisterung.',
]

const leadQuotes = [
	'„… hier sind ja gar keine Computer …“',
	'„… das hätten wir Siemens nie zugetraut …“',
]

const listenEintraege = [
	{
		nummer: 1,
		badge: 'Ausstellung',
		meta: 'März 1995 · Hannover',
		title: 'Xenia auf der CeBIT ’95',
		text: 'Die erste große Öffentlichkeit: Xenia in Halle 15 der Ausstellung „Chancen 2000“.',
		umfang: dossierUmfang,
		action: { label: 'Dossier lesen', href: '#' },
	},
	{
		nummer: 2,
		badge: 'Presse',
		meta: 'März 1995 · bundesweit',
		title: 'Xenia im Spiegel der Presse',
		text: 'Pressestimmen zur Wissensstadt aus den Wochen nach der CeBIT.',
		umfang: '2 Presseartikel · ca. 5 Min.',
		action: { label: 'Dossier lesen', href: '#' },
	},
]

const eintraege = [
	{
		badge: 'Aufsatz',
		title: 'Die Wiederbelebung der Polis zum gemeinsamen Diskurs',
		meta: 'Viertel 04 · 1996',
		href: '#',
	},
	{
		badge: 'Mosaik-Baustein',
		title: 'Baustein 4_3 · Xenario 64/96',
		meta: 'Viertel 04',
		href: '#',
	},
]

const demoListenEintraegeHeading = 'Beispiel: Bibliothek / Listen-Eintrag'
const demoEintraegeHeading = 'Beispiel: Bibliothek / Eintrag'

function RailList({ items }: { items: readonly { id: string; titel: string; active: boolean }[] }) {
	return (
		<ul className="flex flex-col gap-1">
			{items.map((item) => (
				<li key={item.id}>
					<Item render={<Link href="#" />} variant={item.active ? 'muted' : 'default'} size="xs">
						<ItemTitle>{item.titel}</ItemTitle>
					</Item>
				</li>
			))}
		</ul>
	)
}

function ZumRail({ items }: { items: readonly { titel: string; text: string }[] }) {
	return (
		<ul className="flex flex-col gap-2">
			{items.map((item) => (
				<li key={item.titel}>
					<Item render={<Link href="#" />} variant="outline" size="xs">
						<ItemContent>
							<ItemTitle>{item.titel}</ItemTitle>
							<ItemDescription>{item.text}</ItemDescription>
						</ItemContent>
					</Item>
				</li>
			))}
		</ul>
	)
}

function Demo({ heading, children }: { heading: string; children: React.ReactNode }) {
	return (
		<section className="flex flex-col gap-4 border-t border-border pt-10">
			<h2 className="text-sm font-medium text-foreground">{heading}</h2>
			{children}
		</section>
	)
}

// `title` triggers restrictions/ui-string-syntax (a JSX attribute literal
// named `title`, the rule's native-tooltip check) even though it's this
// layout's own `title` prop, not an HTML tooltip — passed through a
// variable instead of inline to stay the harmless case the rule already
// allows (`title={expr}` isn't a `Literal` node).
const dossierTitle = 'Xenia auf der CeBIT ’95'
const aufsatzTitle = 'Städte des Wissens – Metropolen der Informationsgesellschaft'

function DossierVariant() {
	const meta = (
		<>
			<Badge variant="outline">{einleitungBadge}</Badge>
			<span className="font-mono text-xs text-muted-foreground">{dossierUmfang}</span>
		</>
	)

	return (
		<InhaltsseiteLayout
			eyebrow="DOSSIER 01 · AUSSTELLUNG · 8.–15. MÄRZ 1995"
			title={dossierTitle}
			lead="Halle 15, Ausstellung „Chancen 2000 – Computer, Kommunikation und Umwelt“: Hier zeigte die Siemens AG die Wissensstadt erstmals einer breiten Öffentlichkeit."
			meta={meta}
			leftRailLabel="Alle Dossiers · 4"
			leftRail={<RailList items={dossierSiblings} />}
			rightRailLabel="Zum Dossier"
			rightRail={<ZumRail items={dossierZumRail} />}
		>
			<RichText>
				{bodyParagraphs.map((paragraph) => (
					<p key={paragraph}>{paragraph}</p>
				))}
				{leadQuotes.map((quote) => (
					<blockquote key={quote}>{quote}</blockquote>
				))}
			</RichText>
			<Demo heading={demoListenEintraegeHeading}>
				<ul>
					{listenEintraege.map((eintrag) => (
						<BibliothekListenEintrag key={eintrag.nummer} {...eintrag} />
					))}
				</ul>
			</Demo>
			<Demo heading={demoEintraegeHeading}>
				<div className="flex flex-col gap-3">
					{eintraege.map((eintrag) => (
						<BibliothekEintrag key={eintrag.title} {...eintrag} />
					))}
				</div>
			</Demo>
		</InhaltsseiteLayout>
	)
}

function AufsatzVariant() {
	const meta = <span className="font-serif text-base text-muted-foreground">{aufsatzByline}</span>

	return (
		<InhaltsseiteLayout
			eyebrow="AUFSATZ · 1995 · CA. 24 MIN. · VIERTEL 03 KONTEXTE"
			title={aufsatzTitle}
			meta={meta}
			leftRailLabel="Inhalt"
			leftRail={<RailList items={aufsatzToc} />}
			rightRailLabel="Zum Aufsatz"
			rightRail={<ZumRail items={aufsatzZumRail} />}
		>
			<RichText>
				{bodyParagraphs.map((paragraph) => (
					<p key={paragraph}>{paragraph}</p>
				))}
			</RichText>
			<Demo heading={demoListenEintraegeHeading}>
				<ul>
					{listenEintraege.map((eintrag) => (
						<BibliothekListenEintrag key={eintrag.nummer} {...eintrag} />
					))}
				</ul>
			</Demo>
			<Demo heading={demoEintraegeHeading}>
				<div className="flex flex-col gap-3">
					{eintraege.map((eintrag) => (
						<BibliothekEintrag key={eintrag.title} {...eintrag} />
					))}
				</div>
			</Demo>
		</InhaltsseiteLayout>
	)
}

// Issue #181 review (previous attempt): the Aufsatz's own right rail is
// genuinely optional (Figma's Viertel card, English version and original
// address are each shown "only when it exists" — epic #180 user story 12),
// so a page with none of those set renders with no `rightRail` at all. This
// variant exercises that path end-to-end, next to `AufsatzVariant`, which
// always sets one — otherwise the "no gap when the right rail is left out"
// acceptance criterion only has unit-test coverage, never a rendered page.
function AufsatzOhneZumRailVariant() {
	const meta = <span className="font-serif text-base text-muted-foreground">{aufsatzByline}</span>

	return (
		<InhaltsseiteLayout
			eyebrow="AUFSATZ · 1995 · CA. 24 MIN. · VIERTEL 03 KONTEXTE"
			title={aufsatzTitle}
			meta={meta}
			leftRailLabel="Inhalt"
			leftRail={<RailList items={aufsatzToc} />}
		>
			<RichText>
				{bodyParagraphs.map((paragraph) => (
					<p key={paragraph}>{paragraph}</p>
				))}
			</RichText>
		</InhaltsseiteLayout>
	)
}

const VARIANT_COMPONENTS: Record<Variant, () => React.ReactNode> = {
	dossier: DossierVariant,
	aufsatz: AufsatzVariant,
	'aufsatz-ohne-zum-rail': AufsatzOhneZumRailVariant,
}

export default async function InhaltsseiteVorschauPage({
	params,
}: PageProps<'/vorschau/inhaltsseite/[variant]'>) {
	const { variant } = await params
	if (!VARIANTS.includes(variant as Variant)) notFound()
	const typedVariant = variant as Variant
	const VariantComponent = VARIANT_COMPONENTS[typedVariant]

	return (
		<SiteShell>
			<main>
				<Ortsleiste breadcrumbs={fakeBreadcrumbs[typedVariant]} next={fakeNext[typedVariant]} />
				<VariantComponent />
			</main>
		</SiteShell>
	)
}

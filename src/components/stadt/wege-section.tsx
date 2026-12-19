import { PageSection } from '@/components/layout/page-section'
import { SectionTitle } from '@/components/layout/section-title'
import { WegLeiste } from '@/components/navigation/weg-leiste'
import { GangartKarteLesenStatus } from '@/components/reading-state/gangart-karte-lesen-status'
import { GangartKarteSchauenStatus } from '@/components/reading-state/gangart-karte-schauen-status'
import { GangartKarte, type GangartKarteProps } from '@/components/ui/gangart-karte'
import type { Kapitel, Station, Viertel, Zentrum } from '@/lib/content'
import { t } from '@/lib/dictionary'

interface WegeSectionProps {
	// The section's own `id`, the Bild-Hero's "Wege … ↓" action scrolls to —
	// its own value per page (zentrum-detail.tsx's and viertel-detail.tsx's
	// own `WEGE_ANCHOR`), not unified into one literal here, since each is a
	// real, possibly bookmarked fragment on its own page.
	anchor: string
	tagline: string
	viertel: readonly Viertel[]
	zentrum: Zentrum | undefined
	aktuellId: string
	schauenGangart: GangartKarteProps | undefined
	schauenStationen: readonly Station[] | undefined
	lesenGangart: GangartKarteProps | undefined
	kapitel: readonly Kapitel[]
}

// The Wege section (issue #247): the Weg-Leiste plus the Schauen and Lesen
// Gangart-Karten, shared between the Zentrum and the Viertel page (issues
// #97, #98) — only the anchor, the tagline and the two Gangart-Karten
// themselves differ per page; `title`/`description` read the same two
// dictionary keys on both. Whether this section renders at all (the Viertel
// page skips it without either Gangart; the Zentrum page never does) is each
// caller's own call, not this component's.
function WegeSection({
	anchor,
	tagline,
	viertel,
	zentrum,
	aktuellId,
	schauenGangart,
	schauenStationen,
	lesenGangart,
	kapitel,
}: WegeSectionProps) {
	return (
		<PageSection id={anchor} data-slot="wege-section">
			<SectionTitle
				tagline={tagline}
				title={t('wege.title')}
				description={t('wege.description')}
				className="mb-10"
			/>
			<WegLeiste viertel={viertel} zentrum={zentrum} aktuellId={aktuellId} className="mb-6" />
			{(schauenGangart || lesenGangart) && (
				<div className="flex flex-col gap-6 lg:flex-row">
					{schauenGangart && schauenStationen && (
						<GangartKarte
							{...schauenGangart}
							lesezeichen={<GangartKarteSchauenStatus stationen={schauenStationen} />}
						/>
					)}
					{lesenGangart && (
						<GangartKarte
							{...lesenGangart}
							lesezeichen={<GangartKarteLesenStatus kapitel={kapitel} />}
						/>
					)}
				</div>
			)}
		</PageSection>
	)
}

export { WegeSection }

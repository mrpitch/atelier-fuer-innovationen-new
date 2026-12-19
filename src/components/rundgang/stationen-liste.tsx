import Link from 'next/link'

import { stationIllustrationId } from '@/components/rundgang/station-stopp'
import { Badge } from '@/components/ui/badge'
import { Illustration } from '@/components/ui/illustration'
import {
	decorativeCta,
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from '@/components/ui/item'
import type { Rundgang, Station } from '@/lib/content'
import { t } from '@/lib/dictionary'
import { formatTwoDigits } from '@/lib/utils/format-two-digits'
import { shortTitleOrTitle } from '@/lib/utils/short-title-or-title'

// A Station's own row status in "Stationen im Detail" (Figma T05 "begonnen",
// 36594:10769, issue #200): "besucht" marks it gelesen with a "✓ Besucht"
// Badge, "zuletzt" marks the reader's own Lesezeichen with a "Zuletzt hier"
// Badge instead, "weiter" marks the Station right after it with a filled
// "Hier weiter" CTA (Item itself tinted, Figma's "muted" variant) in place
// of the plain "Hier einsteigen" every other row keeps. Undefined (every row
// plain) is the Erstbesuch default.
type StationenRowStatus = 'besucht' | 'weiter' | 'zuletzt'

interface StationenListeProps {
	rundgang: Rundgang
	// In route order (station.ts's orderStationen) — not renumbered here.
	stationen: readonly Station[]
	status?: Readonly<Record<string, StationenRowStatus>>
}

// Xenia / Rundgang / Stationen im Detail (Figma T05, issue #118; row status
// issue #200): every Station of a Rundgang as a numbered Item, linking to
// its own page. Takes the Stationen themselves and an optional per-row
// status, not a ContentGraph or the reader's own storage — a Server
// Component renders the Erstbesuch default (no `status`) directly, and
// StationenListeStatus (reading-state/stationen-liste-status.tsx) renders
// this again on the client with the reader's real statuses, after hydration.
function StationenListe({ rundgang, stationen, status }: StationenListeProps) {
	return (
		<ol className="flex flex-col gap-3">
			{stationen.map((station) => {
				const rowStatus = status?.[station.id]
				const weiter = rowStatus === 'weiter'

				return (
					<li key={station.id}>
						<Item
							render={<Link href={station.url} />}
							variant={weiter ? 'muted' : 'outline'}
							size="xs"
						>
							<span
								aria-hidden="true"
								className="w-8 shrink-0 text-center font-mono text-base text-muted-foreground"
							>
								{formatTwoDigits(station.number)}
							</span>
							<ItemMedia>
								<Illustration
									id={stationIllustrationId(station, rundgang)}
									label={shortTitleOrTitle(station)}
								/>
							</ItemMedia>
							<ItemContent>
								<ItemTitle>{shortTitleOrTitle(station)}</ItemTitle>
								<ItemDescription>{station.description}</ItemDescription>
							</ItemContent>
							{decorativeCta(
								weiter ? 'default' : 'outline',
								t(weiter ? 'stationenListe.hierWeiter' : 'stationenListe.hierEinsteigen'),
								<>
									{/* Figma's own Item drops the "ca." StationDetail's heading already
									    carries ("stationenListe.readingTime"); reused as-is here for one
									    phrasing sitewide rather than a second, Figma-only reading-time key. */}
									<span className="text-sm text-muted-foreground">
										{t('stationenListe.readingTime', { n: station.readingTimeMinutes })}
									</span>
									{rowStatus === 'besucht' && (
										<Badge variant="secondary">{t('stationenListe.besucht')}</Badge>
									)}
									{rowStatus === 'zuletzt' && (
										<Badge variant="secondary">{t('stationenListe.zuletztHier')}</Badge>
									)}
								</>,
							)}
						</Item>
					</li>
				)
			})}
		</ol>
	)
}

export { StationenListe, type StationenRowStatus }

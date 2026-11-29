import Link from 'next/link'

import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/components/ui/icons'
import { formatTwoDigits } from '@/lib/utils/format-two-digits'

interface BibliothekListenEintragProps {
	nummer: number
	badge: string
	meta: string
	title: string
	text: string
	umfang: string
	action: { label: string; href: string }
}

// Xenia / Bibliothek / Listen-Eintrag (component set 36793:17102; Desktop
// 36605:16773, Mobile 36793:17089; epic #180 issue #181): one row of the
// Bibliothek-Liste (`/bibliothek`, issue #182) — its number, type Badge,
// meta line, title, text, the "Umfang" line and a "{Typ} lesen" action. One
// component renders both breakpoints: the row switches from a stacked card
// to a single line at `lg` (Kartei design system, Breakpoints), not two
// separate trees. The action's label and destination are the caller's own
// (epic #180: "Dossier lesen", "Aufsatz lesen", …), since this component
// knows nothing about which content kind it lists.
function BibliothekListenEintrag({
	nummer,
	badge,
	meta,
	title,
	text,
	umfang,
	action,
}: BibliothekListenEintragProps) {
	return (
		<li
			data-slot="bibliothek-listen-eintrag"
			className="flex flex-col gap-4 border-b border-border py-6 last:border-b-0 lg:flex-row lg:items-start lg:gap-10 lg:py-8"
		>
			<span className="font-heading text-4xl text-muted-foreground lg:w-10 lg:shrink-0">
				{formatTwoDigits(nummer)}
			</span>
			<div className="flex flex-1 flex-col gap-4 lg:flex-row lg:items-start lg:gap-10">
				<div className="flex flex-col gap-2.5 lg:w-2/5 lg:shrink-0">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="outline">{badge}</Badge>
						<span className="font-mono text-xs text-muted-foreground">{meta}</span>
					</div>
					<p className="font-heading text-4xl text-foreground">{title}</p>
				</div>
				<div className="flex flex-1 flex-col gap-3.5">
					<p className="font-serif text-xl text-foreground">{text}</p>
					<p className="font-mono text-xs text-muted-foreground">{umfang}</p>
				</div>
			</div>
			<Link href={action.href} className={buttonVariants({ variant: 'default' })}>
				{action.label}
				<Icon iconName="arrowRight" data-icon="inline-end" />
			</Link>
		</li>
	)
}

export { BibliothekListenEintrag }

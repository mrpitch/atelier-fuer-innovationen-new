import Link from 'next/link'
import type * as React from 'react'

import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'

interface RailCardProps {
	href: string
	title: React.ReactNode
	description?: React.ReactNode
	// A leading visual, e.g. an Aufsatz's own Viertel Illustration (issue
	// #183) — unset for the plain title/description cards every other
	// Inhaltsseite right rail uses.
	media?: React.ReactNode
}

// One linked card of an Inhaltsseite's right "Zum …" rail (epic #180's own
// "RailHeading/RailCard duplicated across dossier-detail and ereignis-detail"
// judgement call, #184/#186): a third copy for the Aufsatz page (issue #183)
// would have made it four, so this is the one shared shape instead —
// dossier-detail.tsx and ereignis-detail.tsx both moved onto it.
function RailCard({ href, title, description, media }: RailCardProps) {
	return (
		<li data-slot="rail-card">
			<Item render={<Link href={href} />} variant="outline" size="xs">
				{media && <ItemMedia>{media}</ItemMedia>}
				<ItemContent>
					<ItemTitle>{title}</ItemTitle>
					{description && <ItemDescription>{description}</ItemDescription>}
				</ItemContent>
			</Item>
		</li>
	)
}

export { RailCard }

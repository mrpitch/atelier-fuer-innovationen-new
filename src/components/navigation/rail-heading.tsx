import type * as React from 'react'

// A rail's own heading, or an in-column section heading that shares its
// style (Figma names both a plain "Label", sentence case, not the uppercase
// MonoLabel eyebrow treatment: a Dossier's "Inhalt des Dossiers", a
// Mosaik-Baustein's "Bausteine"). InhaltsseiteLayout uses this for its own
// left and right rails; a page's own section reuses it directly instead of a
// third hand-rolled copy (epic #180's own "RailHeading … duplicated across
// dossier-detail and ereignis-detail" judgement call, #184).
function RailHeading({ children }: { children: React.ReactNode }) {
	return (
		<h2 data-slot="rail-heading" className="mb-4 text-sm font-medium text-foreground">
			{children}
		</h2>
	)
}

export { RailHeading }

import { cn } from 'cn'
import type * as React from 'react'

// Xenia / Typography / Lead (Figma component 36698:55094, "Maps to shadcn/ui
// Typography"; issue #181): the Kartei Quotes-and-lead role (design system
// doc, Typography — "Literata, Italic for the lead paragraph") for a Lead
// paragraph outside the MDX body, e.g. an Inhaltsseite's Seitenkopf subtitle.
// The shadcn/ui registry serves no base-nova `typography` item yet, the same
// gap Rich Text (ui/rich-text.tsx) already fills by hand instead of
// installing one.
function Lead({ className, ...props }: React.ComponentProps<'p'>) {
	return (
		<p
			data-slot="lead"
			className={cn('font-serif text-xl text-muted-foreground italic', className)}
			{...props}
		/>
	)
}

export { Lead }

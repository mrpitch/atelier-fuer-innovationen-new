import { cn } from 'cn'
import type * as React from 'react'

// Xenia / Typography / Rich Text (Figma component 36698:54377, "Maps to
// shadcn/ui Typography"; issue #101): the Kartei styling for a document's
// MDX body — Literata, the Source Text Rule's face for the original Xenia
// texts (kartei-design-system.md, Typography). The shadcn/ui registry
// serves no base-nova `typography` item yet (404 as of this writing), so
// this styles the body's plain elements by hand instead of installing one.
//
// A body's Lead paragraph (issue #138, Figma T06: `Typography / Lead` above
// `Typography / Blockquote` in the Stadtführer text) is the registered
// `<Lead>` MDX component (ui/lead.tsx), not a markdown convention — the
// epic's lead is part of the MDX body, and content can't mark a plain
// paragraph as special without one (content-layer.md, Bodies: "Components,
// not imports"). Lead's own `text-muted-foreground` suits its other use, a
// page subtitle outside the body; here it is original Xenia text (the
// Source Text Rule), so the body overrides it to the reading text's own
// colour, same as the blockquote it introduces. Figma T06 sets that lead in
// Literata Regular 24px, not Lead's italic subtitle at 20px, so the body
// overrides size and style too.
function RichText({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="rich-text"
			className={cn(
				'flex flex-col gap-5 font-serif text-lg text-foreground',
				'[&_a]:text-primary [&_a]:underline',
				'[&_blockquote]:font-serif [&_blockquote]:text-xl [&_blockquote]:italic',
				'*:data-[slot=lead]:text-2xl *:data-[slot=lead]:leading-[1.4] *:data-[slot=lead]:text-foreground *:data-[slot=lead]:not-italic',
				'[&_h2]:font-heading [&_h2]:text-3xl [&_h2]:text-foreground',
				'[&_h3]:font-heading [&_h3]:text-2xl [&_h3]:text-foreground',
				'[&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5',
				className,
			)}
			{...props}
		/>
	)
}

export { RichText }

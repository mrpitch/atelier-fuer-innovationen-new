import Link from 'next/link'
import type * as React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils/cn'

interface Banner3Action {
	label: string
	href: string
}

interface Banner3Props extends React.ComponentProps<'div'> {
	description: React.ReactNode
	action: Banner3Action
}

// Pro Blocks / Banner / 3 (component set 36698:55109, @shadcndesign/banner-3,
// issue #189, T07 36600:13444): a full-bleed strip with its own text and one
// Button, right-aligned. This instance hides the registry's own "Reject
// all" button, both Button icon slots and the KbdGroup (all `visible:
// false` on the Figma instance), so only the description and the one action
// render — written by hand rather than installed, the same reason
// feature-section-9.tsx gives. `bg-background` matches this instance's own
// fill (Archivstein, variables-kartei.css), not the registry's default. Full-
// bleed is the caller's own concern (a Pro Block doesn't import the layout
// tier, see the FeatureSection9/RundgaengeSchritteStatus full-bleed usage),
// so this component takes it through `className` instead of importing
// `fullBleedBackground` itself.
function Banner3({ description, action, className, ...props }: Banner3Props) {
	return (
		<div data-slot="banner-3" className={cn('bg-background py-4', className)} {...props}>
			<div className="container-padding-x mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6">
				<p className="text-sm text-foreground">{description}</p>
				<Link href={action.href} className={buttonVariants({ variant: 'outline' })}>
					{action.label}
				</Link>
			</div>
		</div>
	)
}

export { Banner3 }

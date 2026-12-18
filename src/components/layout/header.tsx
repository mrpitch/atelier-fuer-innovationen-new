import { cn } from 'cn'
import type * as React from 'react'

import { Container } from '@/components/layout/container'
import { HeaderNav } from '@/components/layout/header-nav'
import { MobileHeader } from '@/components/layout/mobile-header'
import { Werkzeugleiste } from '@/components/layout/werkzeugleiste'
import { Separator } from '@/components/ui/separator'
import type { MenuLink } from '@/lib/content'

interface HeaderProps extends React.ComponentProps<'header'> {
	wortmarke: React.ReactNode
	menu: readonly MenuLink[]
	repositoryUrl: string
	// "Ihre Wege" (WegeMenuStatus), once for the desktop row and once for the
	// mobile panel, which styles it as a full-width row.
	wege?: React.ReactNode
	wegeMobile?: React.ReactNode
}

// Xenia / Site / Header (Figma 36577:16643): the Wortmarke, the header Menu
// with the reader's current area marked, and the Werkzeugleiste (issue
// #163). Stays a Server Component — HeaderNav and the Werkzeugleiste's
// Darstellung control are the only parts that need the browser. From 1024px
// up (`lg`); below it the mobile header takes over.
function Header({
	wortmarke,
	menu,
	repositoryUrl,
	wege,
	wegeMobile,
	className,
	...props
}: HeaderProps) {
	return (
		<>
			<header
				data-slot="header"
				className={cn('relative hidden h-20 items-center bg-background lg:flex', className)}
				{...props}
			>
				<Container className="flex items-center justify-between gap-12">
					{wortmarke}
					<div className="flex items-center gap-4">
						<HeaderNav menu={menu} />
						{wege}
						<Separator orientation="vertical" role="presentation" />
						<Werkzeugleiste repositoryUrl={repositoryUrl} />
					</div>
				</Container>
				{/* The header's own edge, secondary and edge to edge. A page with a Place bar
				    draws the same line under that bar instead (PlaceBar), so this one hides. */}
				<div
					aria-hidden="true"
					className="absolute inset-x-0 bottom-0 h-1 bg-secondary in-[body:has([data-place-bar])]:hidden"
				/>
			</header>
			<MobileHeader
				wortmarke={wortmarke}
				menu={menu}
				repositoryUrl={repositoryUrl}
				wege={wegeMobile}
				className="lg:hidden"
			/>
		</>
	)
}

export { Header }

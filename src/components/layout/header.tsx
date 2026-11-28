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
}

// Xenia / Site / Header (Figma 36577:16643): the Wortmarke, the header Menu
// with the reader's current area marked, and the Werkzeugleiste (issue
// #163). Stays a Server Component — HeaderNav and the Werkzeugleiste's
// Darstellung control are the only parts that need the browser. From 1024px
// up (`lg`); below it the mobile header takes over.
function Header({ wortmarke, menu, repositoryUrl, className, ...props }: HeaderProps) {
	return (
		<>
			<header
				data-slot="header"
				className={cn('hidden h-16 items-center bg-background lg:flex', className)}
				{...props}
			>
				<Container className="flex items-center justify-between gap-12">
					{wortmarke}
					<div className="flex items-center gap-4">
						<HeaderNav menu={menu} />
						<Separator orientation="vertical" role="presentation" />
						<Werkzeugleiste repositoryUrl={repositoryUrl} />
					</div>
				</Container>
			</header>
			<MobileHeader
				wortmarke={wortmarke}
				menu={menu}
				repositoryUrl={repositoryUrl}
				className="lg:hidden"
			/>
		</>
	)
}

export { Header }

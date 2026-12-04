import type * as React from 'react'

import { Header } from '@/components/layout/header'
import { SiteFooter } from '@/components/layout/site-footer'
import { Wortmarke } from '@/components/layout/wortmarke'
import { contentGraph } from '@/lib/content'

// The site Header and Footer (Kartei design system, Navigation), around
// every page's own content, capped to the 1280px the Header and Footer share
// (Container) — every route calls this except a Station page's
// (issue #120): its own Rundgang-Leiste takes the Header's place (it renders
// SiteFooter itself), so RootLayout stopped rendering them for every route
// alike.
function SiteShell({ children }: { children: React.ReactNode }) {
	const graph = contentGraph()
	const headerMenu = graph.getMenu('header')
	const wortmarke = <Wortmarke site={graph.site} homeUrl={graph.navigation.url} />

	return (
		<>
			<Header wortmarke={wortmarke} menu={headerMenu} repositoryUrl={graph.site.repository} />
			<div data-slot="site-content" className="mx-auto w-full max-w-7xl">
				{children}
			</div>
			<SiteFooter />
		</>
	)
}

export { SiteShell }

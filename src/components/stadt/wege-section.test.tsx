import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { GangartKarteProps } from '@/components/viertel/gangart-karte'
import { buildContentGraph } from '@/lib/content'

import { WegeSection } from './wege-section'

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__')

const gangart: GangartKarteProps = {
	badge: 'Badge',
	title: 'Titel',
	primary: { label: 'Primär', href: '/primaer' },
	secondary: { label: 'Sekundär', href: '/sekundaer' },
}

describe('WegeSection', () => {
	it("sets the section's own id and renders the Weg-Leiste and both taglines", () => {
		const graph = buildContentGraph(path.join(fixturesDir, 'stadtplan-valid'))
		const [aktuell] = graph.viertel
		if (!aktuell) throw new Error('fixture missing a Viertel')

		const html = renderToStaticMarkup(
			<WegeSection
				anchor="wege-durch-dieses-viertel"
				tagline="Eine Tagline"
				viertel={graph.viertel}
				zentrum={graph.zentrum}
				aktuellId={aktuell.id}
				schauenGangart={undefined}
				schauenStationen={undefined}
				lesenGangart={undefined}
				kapitel={[]}
			/>,
		)

		expect(html).toContain('id="wege-durch-dieses-viertel"')
		expect(html).toContain('data-slot="weg-leiste"')
		expect(html).toContain('Eine Tagline')
	})

	it('leaves out the Gangart-Karte row entirely when neither Gangart is given', () => {
		const graph = buildContentGraph(path.join(fixturesDir, 'stadtplan-valid'))
		const [aktuell] = graph.viertel
		if (!aktuell) throw new Error('fixture missing a Viertel')

		const html = renderToStaticMarkup(
			<WegeSection
				anchor="wege"
				tagline="Eine Tagline"
				viertel={graph.viertel}
				zentrum={graph.zentrum}
				aktuellId={aktuell.id}
				schauenGangart={undefined}
				schauenStationen={undefined}
				lesenGangart={undefined}
				kapitel={[]}
			/>,
		)

		expect(html).not.toContain('data-slot="gangart-karte"')
	})

	it('renders a Lesen Gangart-Karte on its own, without needing a Schauen Rundgang', () => {
		const graph = buildContentGraph(path.join(fixturesDir, 'stadtplan-valid'))
		const [aktuell] = graph.viertel
		if (!aktuell) throw new Error('fixture missing a Viertel')

		const html = renderToStaticMarkup(
			<WegeSection
				anchor="wege"
				tagline="Eine Tagline"
				viertel={graph.viertel}
				zentrum={graph.zentrum}
				aktuellId={aktuell.id}
				schauenGangart={undefined}
				schauenStationen={undefined}
				lesenGangart={gangart}
				kapitel={[]}
			/>,
		)

		expect(html).toContain('data-slot="gangart-karte"')
		expect(html).toContain('Titel')
	})
})

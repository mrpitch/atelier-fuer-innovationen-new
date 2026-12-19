import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { buildContentGraph } from '@/lib/content'

import { WeiterImStadtplan } from './weiter-im-stadtplan'

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__')

describe('WeiterImStadtplan', () => {
	it('renders the Mini-Stadtplan, the given title, and Items linking to the previous and next neighbour', () => {
		const graph = buildContentGraph(path.join(fixturesDir, 'stadtplan-valid'))
		const [erste] = graph.viertel
		const letzte = graph.viertel.at(-1)
		if (!erste || !letzte) throw new Error('fixture missing a Viertel')

		const html = renderToStaticMarkup(
			<WeiterImStadtplan
				viertel={graph.viertel}
				zentrum={graph.zentrum}
				aktuellId={erste.id}
				title="Weiter im Stadtplan"
				previous={letzte}
				next={erste}
			/>,
		)

		expect(html).toContain('data-slot="mini-stadtplan"')
		expect(html).toContain('Weiter im Stadtplan')
		expect(html).toContain(`href="${letzte.url}"`)
		expect(html).toContain(`href="${erste.url}"`)
	})

	it('leaves out an Item for whichever side has no neighbour', () => {
		const graph = buildContentGraph(path.join(fixturesDir, 'stadtplan-valid'))
		const [erste] = graph.viertel
		if (!erste) throw new Error('fixture missing a Viertel')

		const html = renderToStaticMarkup(
			<WeiterImStadtplan
				viertel={graph.viertel}
				zentrum={graph.zentrum}
				aktuellId={erste.id}
				title="Weiter im Stadtplan"
				previous={undefined}
				next={erste}
			/>,
		)

		expect(html.match(/data-slot="item"/g)).toHaveLength(1)
	})
})

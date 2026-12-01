import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { BibliothekListenEintrag } from './listen-eintrag'

function render() {
	return renderToStaticMarkup(
		<BibliothekListenEintrag
			nummer={1}
			badge="Ausstellung"
			meta="März 1995 · Hannover"
			title="Xenia auf der CeBIT ’95"
			text="Die erste große Öffentlichkeit: Xenia in Halle 15."
			umfang="6 Originalseiten · 2 Presseartikel · ca. 20 Min."
			action={{ label: 'Dossier lesen', href: '#dossier' }}
		/>,
	)
}

describe('BibliothekListenEintrag', () => {
	it('shows the number, Badge, meta, title, text, Umfang line and action (issue #181, epic #180 user story 6)', () => {
		const html = render()

		expect(html).toContain('data-slot="bibliothek-listen-eintrag"')
		expect(html).toContain('01')
		expect(html).toContain('data-variant="outline"')
		expect(html).toContain('Ausstellung')
		expect(html).toContain('März 1995 · Hannover')
		expect(html).toContain('Xenia auf der CeBIT ’95')
		expect(html).toContain('Die erste große Öffentlichkeit: Xenia in Halle 15.')
		expect(html).toContain('6 Originalseiten · 2 Presseartikel · ca. 20 Min.')
		expect(html).toContain('href="#dossier"')
		expect(html).toContain('Dossier lesen')
	})

	it('switches from a stacked card to a single line at lg, one component for both (user story 7)', () => {
		const html = render()

		const classes = /<li[^>]* class="([^"]*)"/.exec(html)?.[1].split(' ') ?? []

		expect(classes).toEqual(
			expect.arrayContaining(['flex-col', 'lg:flex-row', 'lg:items-start', 'lg:gap-10']),
		)
	})

	it('pairs the number with the Badge/title block below lg, as Figma Mobile 36793:17089 draws it', () => {
		const html = render()

		const classes = /<div[^>]* class="([^"]*)"/.exec(html)?.[1].split(' ') ?? []

		expect(classes).toEqual(expect.arrayContaining(['items-start', 'gap-4', 'lg:contents']))
	})
})

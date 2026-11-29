import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { BibliothekEintrag } from './eintrag'

describe('BibliothekEintrag', () => {
	it('renders the Badge, title, meta and a ghost "Lesen" restating the row\'s own link (issue #181)', () => {
		const html = renderToStaticMarkup(
			<BibliothekEintrag
				badge="Aufsatz"
				title="Die Wiederbelebung der Polis zum gemeinsamen Diskurs"
				meta="Viertel 04 · 1996"
				href="#eintrag"
			/>,
		)

		expect(html).toContain('data-slot="bibliothek-eintrag"')
		expect(html).toContain('href="#eintrag"')
		expect(html).toContain('data-variant="secondary"')
		expect(html).toContain('Aufsatz')
		expect(html).toContain('Die Wiederbelebung der Polis zum gemeinsamen Diskurs')
		expect(html).toContain('Viertel 04 · 1996')
		expect(html).toContain('Lesen')
		expect(html).toContain('aria-hidden="true"')
	})

	it('is a single link: the "Lesen" CTA is a decorative span, not a second anchor or button', () => {
		const html = renderToStaticMarkup(
			<BibliothekEintrag badge="Dossier" title="Titel" meta="Meta" href="#titel" />,
		)

		expect(html.match(/<a /g)).toHaveLength(1)
		expect(html).not.toContain('<button')
	})
})

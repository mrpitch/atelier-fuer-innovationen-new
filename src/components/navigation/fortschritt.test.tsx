import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Fortschritt } from './fortschritt'

describe('Fortschritt', () => {
	it('fills the segments up to "current" and leaves the rest unfilled', () => {
		const html = renderToStaticMarkup(<Fortschritt total={8} current={3} />)

		expect(html.match(/bg-primary/g)).toHaveLength(3)
		expect(html.match(/bg-border/g)).toHaveLength(5)
	})

	it('renders one segment per "total", at either end', () => {
		expect(
			renderToStaticMarkup(<Fortschritt total={4} current={0} />).match(/bg-border/g),
		).toHaveLength(4)
		expect(
			renderToStaticMarkup(<Fortschritt total={4} current={4} />).match(/bg-primary/g),
		).toHaveLength(4)
	})

	it('carries its own accessible progress state, not colour alone (issue #196)', () => {
		const html = renderToStaticMarkup(<Fortschritt total={8} current={3} />)

		expect(html).toContain('role="progressbar"')
		expect(html).toContain('aria-valuenow="3"')
		expect(html).toContain('aria-valuemin="0"')
		expect(html).toContain('aria-valuemax="8"')
		expect(html).toContain('aria-label="3 von 8 Stationen gelesen"')
	})

	it('names the accessible label itself when given one (issue #198: Kapitel, not Stationen)', () => {
		const html = renderToStaticMarkup(
			<Fortschritt total={8} current={3} label="3 von 8 Kapitel gelesen" />,
		)

		expect(html).toContain('aria-label="3 von 8 Kapitel gelesen"')
	})
})

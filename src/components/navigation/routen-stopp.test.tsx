import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { RoutenStopp } from './routen-stopp'

describe('RoutenStopp', () => {
	it('shows its own Nummer and Name instead of an illustration, and links to its Station', () => {
		const href = '/test-rundgang/1'
		const html = renderToStaticMarkup(
			<RoutenStopp href={href} nummer={1} name="Stätten der Begegnung" />,
		)

		expect(html).toContain(`href="${href}"`)
		expect(html).toContain('data-slot="routen-stopp"')
		expect(html).toContain('>1<')
		expect(html).toContain('Stätten der Begegnung')
	})

	it('defaults to "offen" when no status is given, in words', () => {
		const href = '/test-rundgang/1'
		const html = renderToStaticMarkup(<RoutenStopp href={href} nummer={1} name="Test" />)

		expect(html).toContain('data-status="offen"')
		expect(html).not.toContain('aria-current')
		expect(html).toContain('Offen')
	})

	it('marks the current Routen-Stopp with aria-current="page", in words (issue #120)', () => {
		const href = '/test-rundgang/1'
		const html = renderToStaticMarkup(
			<RoutenStopp href={href} nummer={1} name="Test" status="aktuell" />,
		)

		expect(html).toContain('data-status="aktuell"')
		expect(html).toContain('aria-current="page"')
		expect(html).toContain('Aktuell')
	})

	it('marks a Routen-Stopp already gelesen, in words and with no aria-current', () => {
		const href = '/test-rundgang/1'
		const html = renderToStaticMarkup(
			<RoutenStopp href={href} nummer={1} name="Test" status="gelesen" />,
		)

		expect(html).toContain('data-status="gelesen"')
		expect(html).not.toContain('aria-current')
		expect(html).toContain('Gelesen')
	})
})

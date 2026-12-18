import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { LogoMarke } from './logo-marke'

describe('LogoMarke', () => {
	it('is a decorative 240 × 240 svg', () => {
		const html = renderToStaticMarkup(<LogoMarke />)

		expect(html).toContain('data-slot="logo-marke"')
		expect(html).toContain('aria-hidden="true"')
		expect(html).toContain('viewBox="0 0 240 240"')
	})

	it('takes every colour from a design-token class so it follows Light and Dark', () => {
		const html = renderToStaticMarkup(<LogoMarke />)

		expect(html).not.toMatch(/(?:fill|stroke)="#/i)
		const classes = [...html.matchAll(/class="([^"]+)"/g)].flatMap(([, c]) => c!.split(' '))
		expect(classes.length).toBeGreaterThan(0)
		for (const c of classes) {
			expect(c).toMatch(/^(?:fill|stroke)-(?:secondary|foreground|card|primary|chart-4)$/)
		}
	})
})

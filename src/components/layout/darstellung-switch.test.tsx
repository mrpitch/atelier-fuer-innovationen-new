import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { DarstellungSwitch } from './darstellung-switch'

describe('DarstellungSwitch', () => {
	it('names the trigger in German and renders both the sun and the moon icon', () => {
		const html = renderToStaticMarkup(<DarstellungSwitch />)

		expect(html).toContain('aria-label="Darstellung wählen"')
		expect(html.match(/<svg/g)).toHaveLength(2)
	})

	it('swaps the trigger icons through the dark variant, not a mounted guard', () => {
		const html = renderToStaticMarkup(<DarstellungSwitch />)

		expect(html).toContain('dark:scale-0')
		expect(html).toContain('dark:scale-100')
	})
})

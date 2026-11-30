import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { SteckbriefFakt } from './steckbrief-fakt'

describe('SteckbriefFakt', () => {
	it('renders the label as a dt and the value as a dd', () => {
		const html = renderToStaticMarkup(<SteckbriefFakt label="Zeitraum" wert="Juni 1997" />)

		expect(html).toContain('data-slot="steckbrief-fakt"')
		expect(html).toMatch(/<dt[^>]*>Zeitraum<\/dt>/)
		expect(html).toMatch(/<dd[^>]*class="[^"]*font-heading[^"]*"[^>]*>Juni 1997<\/dd>/)
	})
})

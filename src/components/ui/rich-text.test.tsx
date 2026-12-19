import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Lead } from './lead'
import { RichText } from './rich-text'

describe('RichText', () => {
	it('renders a Lead paragraph in the reading text colour, not its own muted default (issue #138)', () => {
		const html = renderToStaticMarkup(
			<RichText>
				<Lead>Lead-Text.</Lead>
			</RichText>,
		)

		expect(html).toContain('data-slot="lead"')
		expect(html).toContain('*:data-[slot=lead]:text-foreground')
		expect(html).toContain('*:data-[slot=lead]:text-2xl')
		expect(html).toContain('*:data-[slot=lead]:not-italic')
		expect(html).toContain('*:data-[slot=lead]:leading-[1.4]')
	})
})

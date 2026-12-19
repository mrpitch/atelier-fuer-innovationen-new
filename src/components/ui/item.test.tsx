import Link from 'next/link'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { decorativeCta, ItemMedia, NachbarItem } from './item'

const href = '/test-viertel'

describe('NachbarItem', () => {
	it('renders an outline Item linking to its own neighbour, with the title and description given', () => {
		const html = renderToStaticMarkup(
			<NachbarItem
				render={<Link href={href} />}
				title="Annäherung"
				description="Vorheriges Viertel"
			/>,
		)

		expect(html).toContain(`href="${href}"`)
		expect(html).toContain('data-variant="outline"')
		expect(html).toContain('Annäherung')
		expect(html).toContain('Vorheriges Viertel')
	})

	it('leaves the description and the media out when neither is given', () => {
		const html = renderToStaticMarkup(
			<NachbarItem render={<Link href={href} />} title="Annäherung" />,
		)

		expect(html).not.toContain('data-slot="item-description"')
		expect(html).not.toContain('data-slot="item-media"')
	})

	it('renders the given media and trailing cta beside the title', () => {
		const html = renderToStaticMarkup(
			<NachbarItem
				render={<Link href={href} />}
				media={<ItemMedia className="size-12" />}
				title="Annäherung"
				cta={decorativeCta('outline', 'Weiter')}
			/>,
		)

		expect(html).toContain('data-slot="item-media"')
		expect(html).toContain('data-slot="item-actions"')
		expect(html).toContain('Weiter')
	})

	it('passes size and className through to the underlying Item', () => {
		const html = renderToStaticMarkup(
			<NachbarItem
				render={<Link href={href} />}
				title="Annäherung"
				size="xs"
				className="md:flex-1"
			/>,
		)

		expect(html).toContain('data-size="xs"')
		expect(html).toMatch(/class="[^"]*md:flex-1/)
	})
})

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { GithubLink } from './github-link'

describe('GithubLink', () => {
	it('links to the given address, naming it in German, opening in a new tab', () => {
		const html = renderToStaticMarkup(<GithubLink url="https://github.com/example/example" />)

		expect(html).toContain('href="https://github.com/example/example"')
		expect(html).toContain('aria-label="Projekt auf GitHub ansehen"')
		expect(html).toContain('target="_blank"')
		expect(html).toContain('rel="noopener noreferrer"')
		expect(html).toContain('<svg')
	})
})

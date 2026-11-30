import { describe, expect, it } from 'vitest'

import { displayUrl } from './display-url'

describe('displayUrl', () => {
	it('strips the https scheme', () => {
		expect(displayUrl('https://xeniapolis.de/fue/netzw0.html')).toBe(
			'xeniapolis.de/fue/netzw0.html',
		)
	})

	it('strips the http scheme', () => {
		expect(displayUrl('http://example.com')).toBe('example.com')
	})

	it('leaves a URL with no scheme as it is', () => {
		expect(displayUrl('example.com/path')).toBe('example.com/path')
	})
})

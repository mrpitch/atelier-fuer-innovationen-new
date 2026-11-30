import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react', async (importOriginal) => {
	const actual = await importOriginal<typeof import('react')>()
	const mocked = await import('./mock-effectful-hooks')
	return { ...actual, useEffect: mocked.useEffect, useState: mocked.useState }
})

import { renderTwice } from './mock-effectful-hooks'

const { useHydrated } = await import('./use-hydrated')

function Probe() {
	const hydrated = useHydrated()
	return <span data-hydrated={hydrated} />
}

describe('useHydrated', () => {
	it('reads false for the render the server produces, true once mounted', () => {
		const [firstPaint, afterMount] = renderTwice(() => renderToStaticMarkup(<Probe />))

		expect(firstPaint).toContain('data-hydrated="false"')
		expect(afterMount).toContain('data-hydrated="true"')
	})
})

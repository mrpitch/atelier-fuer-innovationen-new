import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { createFakeStorage, recordVisit } from '@/lib/reading-state'

vi.mock('react', async (importOriginal) => {
	const actual = await importOriginal<typeof import('react')>()
	const mocked = await import('@/lib/hooks/mock-effectful-hooks')
	return { ...actual, useEffect: mocked.useEffect, useState: mocked.useState }
})

import { renderTwice } from '@/lib/hooks/mock-effectful-hooks'

const { WegLinie } = await import('./weg-linie')

const first = { abschnittIds: ['erstes-kapitel/1', 'erstes-kapitel/2'] }
const second = { abschnittIds: ['zweites-kapitel/1'] }

describe('WegLinie', () => {
	it('stays Erstbesuch ("offen") on first paint, even when both neighbours are already visited', () => {
		const storage = createFakeStorage()
		for (const id of [...first.abschnittIds, ...second.abschnittIds]) recordVisit(storage, id)
		vi.stubGlobal('window', { localStorage: storage })

		const [firstPaint] = renderTwice(() =>
			renderToStaticMarkup(<WegLinie first={first} second={second} ausrichtung="eingeklappt" />),
		)

		expect(firstPaint).toContain('data-status="offen"')
	})

	it('shows "gelesen", distinct from "offen" by shape too, once both neighbouring Kapitel are gelesen', () => {
		const storage = createFakeStorage()
		for (const id of [...first.abschnittIds, ...second.abschnittIds]) recordVisit(storage, id)
		vi.stubGlobal('window', { localStorage: storage })

		const [, afterMount] = renderTwice(() =>
			renderToStaticMarkup(<WegLinie first={first} second={second} ausrichtung="eingeklappt" />),
		)

		expect(afterMount).toContain('data-status="gelesen"')
		expect(afterMount).toContain('data-[status=gelesen]:w-1')
	})

	it('stays "offen" once hydrated when only one of its two neighbouring Kapitel is gelesen', () => {
		const storage = createFakeStorage()
		for (const id of first.abschnittIds) recordVisit(storage, id)
		vi.stubGlobal('window', { localStorage: storage })

		const [, afterMount] = renderTwice(() =>
			renderToStaticMarkup(<WegLinie first={first} second={second} ausrichtung="eingeklappt" />),
		)

		expect(afterMount).toContain('data-status="offen"')
	})

	it('widens the connector when either neighbouring Kapitel is expanded', () => {
		const html = renderToStaticMarkup(
			<WegLinie first={first} second={second} ausrichtung="ausgeklappt" />,
		)

		expect(html).toContain('data-ausrichtung="ausgeklappt"')
	})
})

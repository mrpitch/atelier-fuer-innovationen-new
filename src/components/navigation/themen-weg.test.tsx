import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { renderTwice } from '@/lib/hooks/mock-effectful-hooks'
import { createFakeStorage, recordVisit } from '@/lib/reading-state'

import type { ThemenWegKapitelItem } from './themen-weg'

vi.mock('react', async (importOriginal) => {
	const actual = await importOriginal<typeof import('react')>()
	const mocked = await import('@/lib/hooks/mock-effectful-hooks')
	return { ...actual, useEffect: mocked.useEffect, useState: mocked.useState }
})

const { ThemenWeg } = await import('./themen-weg')

// Plain data, not content IDs or real content-graph URLs
// (restrictions/content-url-literals, content-layer.md): ThemenWeg takes
// already-resolved props, so this test writes its own.
const kapitel: readonly ThemenWegKapitelItem[] = [
	{
		id: 'erstes-kapitel',
		url: '/erstes-kapitel',
		number: 1,
		title: 'Erstes Kapitel',
		illustration: <svg />,
		viertelNumber: 1,
		viertelTitle: 'Erste',
		current: false,
		abschnittIds: ['erstes-kapitel/erster-abschnitt', 'erstes-kapitel/zweiter-abschnitt'],
	},
	{
		id: 'zweites-kapitel',
		url: '/zweites-kapitel',
		number: 2,
		title: 'Zweites Kapitel',
		illustration: <svg />,
		viertelNumber: 2,
		viertelTitle: 'Zweite',
		current: true,
		abschnittIds: ['zweites-kapitel/erster-abschnitt', 'zweites-kapitel/zweiter-abschnitt'],
	},
	{
		id: 'drittes-kapitel',
		url: '/drittes-kapitel',
		number: 3,
		title: 'Drittes Kapitel',
		illustration: <svg />,
		viertelNumber: 3,
		viertelTitle: 'Dritte',
		current: false,
		abschnittIds: ['drittes-kapitel/erster-abschnitt'],
	},
]

describe('ThemenWeg', () => {
	it('marks only the current Kapitel active, on a Kapitel page', () => {
		const html = renderToStaticMarkup(
			<ThemenWeg leitthemaTitle="Eine Welt für morgen" kapitel={kapitel} />,
		)

		expect(html).toContain('href="/erstes-kapitel"')
		expect(html).toContain('href="/zweites-kapitel"')
		expect(html).toContain('href="/drittes-kapitel"')
		expect(html.match(/data-active=""/g)).toHaveLength(1)
		expect(html.match(/<a[^>]*href="\/zweites-kapitel"[^>]*>/)?.[0]).toContain('data-active=""')
		expect(html.match(/<a[^>]*href="\/erstes-kapitel"[^>]*>/)?.[0]).not.toContain('data-active=""')
	})

	it('expands the current Kapitel to its Abschnitte, with the current one marked, only when given', () => {
		const withAbschnitte: readonly ThemenWegKapitelItem[] = kapitel.map((item) =>
			item.id === 'zweites-kapitel'
				? {
						...item,
						abschnitte: [
							{
								id: 'erster-abschnitt',
								url: '/zweites-kapitel/erster-abschnitt',
								number: '2.1',
								title: 'Erster Abschnitt',
								current: false,
							},
							{
								id: 'zweiter-abschnitt',
								url: '/zweites-kapitel/zweiter-abschnitt',
								number: '2.2',
								title: 'Zweiter Abschnitt',
								current: true,
							},
						],
					}
				: item,
		)

		const withoutAbschnitte = renderToStaticMarkup(
			<ThemenWeg leitthemaTitle="Eine Welt für morgen" kapitel={kapitel} />,
		)
		expect(withoutAbschnitte).not.toContain('Erster Abschnitt')
		expect(withoutAbschnitte).not.toContain('Zweiter Abschnitt')

		const html = renderToStaticMarkup(
			<ThemenWeg leitthemaTitle="Eine Welt für morgen" kapitel={withAbschnitte} />,
		)
		expect(html).toContain('href="/zweites-kapitel/erster-abschnitt"')
		expect(html).toContain('href="/zweites-kapitel/zweiter-abschnitt"')
		expect(html.match(/data-active=""/g)).toHaveLength(1)
		expect(html.match(/<a[^>]*href="\/zweites-kapitel\/zweiter-abschnitt"[^>]*>/)?.[0]).toContain(
			'data-active=""',
		)
		expect(
			html.match(/<a[^>]*href="\/zweites-kapitel\/erster-abschnitt"[^>]*>/)?.[0],
		).not.toContain('data-active=""')
	})

	it('stays Erstbesuch on first paint, then marks a Weg-Linie "gelesen" once both its Kapitel are (issue #197)', () => {
		const storage = createFakeStorage()
		for (const id of [...kapitel[0]!.abschnittIds, ...kapitel[1]!.abschnittIds]) {
			recordVisit(storage, id)
		}
		vi.stubGlobal('window', { localStorage: storage })

		const [firstPaint, afterMount] = renderTwice(() =>
			renderToStaticMarkup(<ThemenWeg leitthemaTitle="Eine Welt für morgen" kapitel={kapitel} />),
		)

		expect(firstPaint.match(/data-status="gelesen"/g)).toBeNull()
		expect(firstPaint.match(/data-status="offen"/g)).toHaveLength(2)

		expect(afterMount.match(/data-status="gelesen"/g)).toHaveLength(1)
		expect(afterMount.match(/data-status="offen"/g)).toHaveLength(1)
	})

	it('leaves a Weg-Linie "offen" once hydrated when only one of its two Kapitel is gelesen', () => {
		const storage = createFakeStorage()
		for (const id of kapitel[0]!.abschnittIds) recordVisit(storage, id)
		vi.stubGlobal('window', { localStorage: storage })

		const [, afterMount] = renderTwice(() =>
			renderToStaticMarkup(<ThemenWeg leitthemaTitle="Eine Welt für morgen" kapitel={kapitel} />),
		)

		expect(afterMount.match(/data-status="gelesen"/g)).toBeNull()
		expect(afterMount.match(/data-status="offen"/g)).toHaveLength(2)
	})
})

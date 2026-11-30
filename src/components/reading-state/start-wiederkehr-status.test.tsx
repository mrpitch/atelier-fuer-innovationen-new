import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { buildContentGraph } from '@/lib/content'
import { createFakeStorage, recordVisit } from '@/lib/reading-state'

// See fortschritt-status.test.tsx for why useEffect/useState are mocked this
// way: a second call to the same component function sees what the first
// call's effect wrote, the same value React's own next render would.
const stateBox = vi.hoisted(() => ({ value: undefined as unknown, initialized: false }))
vi.mock('react', async (importOriginal) => ({
	...(await importOriginal<typeof import('react')>()),
	useEffect: (effect: () => void) => effect(),
	useState: (initial: unknown) => {
		if (!stateBox.initialized) {
			stateBox.value = typeof initial === 'function' ? (initial as () => unknown)() : initial
			stateBox.initialized = true
		}
		return [
			stateBox.value,
			(next: unknown) => {
				stateBox.value =
					typeof next === 'function' ? (next as (prev: unknown) => unknown)(stateBox.value) : next
			},
		]
	},
}))

const { StartWiederkehrStatus } = await import('./start-wiederkehr-status')

// Real Illustration registry IDs (illustration.tsx), not placeholders —
// `Lesezeichen` renders an `Illustration` for the Rundgang and the
// Leitthema, and that registry is a fixed map keyed by the real site's own
// IDs, the same reason rundgaenge-lesezeichen-status.test.tsx's own fixture
// reuses "rundgaenge/besuch-im-zentrum" rather than inventing one.
const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__')
const graph = buildContentGraph(path.join(fixturesDir, 'start-wiederkehr-valid'))

const rundgang = graph.getRundgang('rundgaenge/besuch-im-zentrum')
if (!rundgang) throw new Error('fixture missing rundgaenge/besuch-im-zentrum')
const stationen = graph.getStationenByRundgang(rundgang.id)
const [stationA, stationB, stationC] = stationen
if (!stationA || !stationB || !stationC) throw new Error('fixture missing Stationen')

const { kapitel, leitthema } = graph
const [kapitelEins, kapitelZwei] = kapitel
if (!kapitelEins || !kapitelZwei) throw new Error('fixture missing Kapitel')
if (!leitthema) throw new Error('fixture missing a Leitthema')

const rundgaenge = [{ rundgang, stationen }]
const ortTitelByStationId: Record<string, string> = {}

function stubGlobals(storage: ReturnType<typeof createFakeStorage>) {
	vi.stubGlobal('window', {
		localStorage: storage,
		addEventListener: () => {},
		removeEventListener: () => {},
	})
	vi.stubGlobal('document', { documentElement: { removeAttribute: vi.fn() } })
}

function render(storage: ReturnType<typeof createFakeStorage>) {
	stubGlobals(storage)
	stateBox.initialized = false
	const props = { rundgaenge, ortTitelByStationId, kapitel, leitthema }
	StartWiederkehrStatus(props) // first render: nothing known yet, effect fires
	const result = StartWiederkehrStatus(props) // second render: sees the effect's own write
	return renderToStaticMarkup(result)
}

describe('StartWiederkehrStatus', () => {
	beforeEach(() => {
		stateBox.initialized = false
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('always renders the "Willkommen zurück" shell, even with no Lesezeichen yet — the Erstbesuch default', () => {
		const html = render(createFakeStorage())

		expect(html).toContain('Willkommen zurück')
		expect(html).not.toContain('data-slot="lesezeichen"')
		expect(html).not.toContain('Fortsetzen')
		expect(html).not.toContain('Weiterlesen')
	})

	it('removes data-returning once hydration confirms there is truly no Lesezeichen', () => {
		stubGlobals(createFakeStorage())
		stateBox.initialized = false
		const props = { rundgaenge, ortTitelByStationId, kapitel, leitthema }

		StartWiederkehrStatus(props)
		StartWiederkehrStatus(props)

		expect(document.documentElement.removeAttribute).toHaveBeenCalledWith('data-returning')
	})

	it('does not touch data-returning before the first Lesezeichen is known', () => {
		stubGlobals(createFakeStorage())
		stateBox.initialized = false

		StartWiederkehrStatus({ rundgaenge, ortTitelByStationId, kapitel, leitthema })

		expect(document.documentElement.removeAttribute).not.toHaveBeenCalled()
	})

	it('shows a Lesezeichen for a started Rundgang, "Fortsetzen" to the next unread Station', () => {
		const storage = createFakeStorage()
		recordVisit(storage, stationA.id)

		const html = render(storage)

		expect(html).toContain(`Station ${stationA.number} von ${stationC.number}`)
		expect(html).toContain(rundgang.title)
		expect(html).toContain('Fortsetzen')
		expect(html).toContain(`href="${stationB.url}"`)
		expect(html).not.toContain('Weiterlesen')
	})

	it("falls back to the Rundgang Lesezeichen's own Station once it is already fully gelesen", () => {
		const storage = createFakeStorage()
		for (const station of stationen) {
			recordVisit(storage, station.id)
			vi.advanceTimersByTime(1000)
		}

		const html = render(storage)

		expect(html).toContain(`href="${stationC.url}"`)
	})

	it('shows a Lesezeichen for the Themen-Weg, "Weiterlesen" to the next unread Kapitel', () => {
		const storage = createFakeStorage()
		recordVisit(storage, kapitelEins.id)

		const html = render(storage)

		expect(html).toContain(`Kapitel ${kapitelEins.number} von ${kapitel.length}`)
		expect(html).toContain(leitthema.title)
		expect(html).toContain('Weiterlesen')
		expect(html).toContain(`href="${kapitelZwei.url}"`)
	})

	it("falls back to the Themen-Weg Lesezeichen's own Kapitel once it is already the last one", () => {
		const storage = createFakeStorage()
		recordVisit(storage, kapitelZwei.id)

		const html = render(storage)

		expect(html).toContain(`href="${kapitelZwei.url}"`)
	})

	it('shows a Lesezeichen for both the Rundgang and the Themen-Weg at once, Rundgang first', () => {
		const storage = createFakeStorage()
		recordVisit(storage, stationA.id)
		recordVisit(storage, kapitelEins.id)

		const html = render(storage)

		expect(html.indexOf('Fortsetzen')).toBeLessThan(html.indexOf('Weiterlesen'))
	})

	it('does not move the Themen-Weg Lesezeichen when only a Station is visited', () => {
		const storage = createFakeStorage()
		recordVisit(storage, stationA.id)

		const html = render(storage)

		expect(html).not.toContain('Weiterlesen')
	})
})

import path from 'node:path'
import { fileURLToPath } from 'node:url'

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

const { GangartKarteLesenStatus } = await import('./gangart-karte-lesen-status')

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__')
const graph = buildContentGraph(path.join(fixturesDir, 'gangart-valid'))
const { kapitel } = graph
const [eins, zwei] = kapitel
if (!eins || !zwei) throw new Error('fixture missing at least two Kapitel')

function stubWindow(storage: ReturnType<typeof createFakeStorage>) {
	vi.stubGlobal('window', {
		localStorage: storage,
		addEventListener: () => {},
		removeEventListener: () => {},
	})
}

function render(storage: ReturnType<typeof createFakeStorage>) {
	stubWindow(storage)
	stateBox.initialized = false
	GangartKarteLesenStatus({ kapitel }) // first render: undefined, effect fires
	return GangartKarteLesenStatus({ kapitel }) // second render: sees the effect's own write
}

describe('GangartKarteLesenStatus', () => {
	beforeEach(() => {
		stateBox.initialized = false
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('renders nothing before any Kapitel has been opened — the Erstbesuch default', () => {
		const result = render(createFakeStorage())

		expect(result).toBeNull()
	})

	it('names the Lesezeichen alone when nothing else has been gelesen yet', () => {
		const storage = createFakeStorage()
		recordVisit(storage, eins.id)

		const result = render(storage)

		expect(result).not.toBeNull()
		const [fortschritt, caption] = result?.props.children
		expect(fortschritt.props.current).toBe(0)
		expect(caption.props.children).toBe(`Ihr Lesezeichen: Kapitel ${eins.number}`)
	})

	it('fills the Fortschritt bar and names the gelesen range once more than the Lesezeichen is gelesen', () => {
		const storage = createFakeStorage()
		recordVisit(storage, eins.id)
		vi.advanceTimersByTime(1000)
		recordVisit(storage, zwei.id)

		const result = render(storage)

		expect(result).not.toBeNull()
		const [fortschritt, caption] = result?.props.children
		expect(fortschritt.props.total).toBe(kapitel.length)
		expect(fortschritt.props.current).toBe(1)
		expect(fortschritt.props.label).toBe(`1 von ${kapitel.length} Kapitel gelesen`)
		expect(caption.props.children).toBe(
			`Kapitel ${eins.number}–${eins.number} gelesen · Ihr Lesezeichen: Kapitel ${zwei.number}`,
		)
	})
})

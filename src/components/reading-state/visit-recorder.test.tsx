import { describe, expect, it, vi } from 'vitest'

import { isGelesen } from '@/lib/reading-state'

// useEffect never runs under renderToStaticMarkup (no DOM, no commit phase;
// testing-conventions.md's own precedent, e.g. mobile-header.test.tsx, never
// mounts either), so this runs it synchronously instead of mounting, to
// exercise VisitRecorder's one job: calling recordVisit after mount.
vi.mock('react', async (importOriginal) => ({
	...(await importOriginal<typeof import('react')>()),
	useEffect: (effect: () => void) => effect(),
}))

function createFakeLocalStorage(seed: Readonly<Record<string, string>> = {}) {
	const data = new Map(Object.entries(seed))
	return {
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => {
			data.set(key, value)
		},
	}
}

function createThrowingLocalStorage() {
	return {
		getItem: () => {
			throw new Error('storage is blocked')
		},
		setItem: () => {
			throw new Error('storage is blocked')
		},
	}
}

const { VisitRecorder } = await import('./visit-recorder')

describe('VisitRecorder', () => {
	it('records exactly one visit for the page after mount, and renders nothing', () => {
		const storage = createFakeLocalStorage()
		vi.stubGlobal('window', { localStorage: storage })

		const result = VisitRecorder({ pageId: 'stadt/annaeherung' })

		expect(result).toBeNull()
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(true)
		expect(isGelesen(storage, 'stadt/zentrum')).toBe(false)
	})

	it('renders nothing and never throws when storage is blocked', () => {
		vi.stubGlobal('window', { localStorage: createThrowingLocalStorage() })

		let result: unknown
		expect(() => {
			result = VisitRecorder({ pageId: 'stadt/annaeherung' })
		}).not.toThrow()
		expect(result).toBeNull()
	})
})

import type { ReadingStorage } from './types'

// An in-memory ReadingStorage for tests: the epic's one seam (#188), stood
// in for `localStorage` so a test never touches a browser.
export function createFakeStorage(seed: Readonly<Record<string, string>> = {}): ReadingStorage {
	const data = new Map(Object.entries(seed))
	return {
		getItem: (key) => data.get(key) ?? null,
		setItem: (key, value) => {
			data.set(key, value)
		},
	}
}

// A storage whose every call throws, for the "blocked" case (issue #193):
// some browsers (e.g. Safari private browsing) throw on access instead of
// returning null.
export function createThrowingStorage(): ReadingStorage {
	return {
		getItem: () => {
			throw new Error('storage is blocked')
		},
		setItem: () => {
			throw new Error('storage is blocked')
		},
	}
}

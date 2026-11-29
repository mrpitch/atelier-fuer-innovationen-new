import { describe, expect, it, vi } from 'vitest'

import { createFakeStorage, createThrowingStorage } from './fake-storage'
import { isGelesen, recordVisit, visitedAt } from './visits'

describe('recordVisit and isGelesen', () => {
	it('is not gelesen before any visit', () => {
		const storage = createFakeStorage()
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(false)
	})

	it('marks a page gelesen once visited', () => {
		const storage = createFakeStorage()
		recordVisit(storage, 'stadt/annaeherung')
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(true)
	})

	it('keeps a page gelesen and leaves other pages alone when visited again', () => {
		const storage = createFakeStorage()
		recordVisit(storage, 'stadt/annaeherung')
		recordVisit(storage, 'stadt/annaeherung')
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(true)
		expect(isGelesen(storage, 'stadt/kontexte')).toBe(false)
	})

	it('reads as empty from missing storage', () => {
		const storage = createFakeStorage()
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(false)
	})

	it('reads as empty from an empty string in storage', () => {
		const storage = createFakeStorage({ 'xenia:reading-state': '' })
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(false)
	})

	it('discards a stored entry with an unknown version', () => {
		const storage = createFakeStorage({
			'xenia:reading-state': JSON.stringify({ version: 999, visits: { 'stadt/annaeherung': 1 } }),
		})
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(false)
	})

	it('reads as empty from unparsable JSON in storage', () => {
		const storage = createFakeStorage({ 'xenia:reading-state': 'not json' })
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(false)
	})

	it('reads as empty, and never throws, from a blocked or throwing storage', () => {
		const storage = createThrowingStorage()
		expect(() => isGelesen(storage, 'stadt/annaeherung')).not.toThrow()
		expect(isGelesen(storage, 'stadt/annaeherung')).toBe(false)
	})

	it('never throws when recording a visit to a blocked or throwing storage', () => {
		const storage = createThrowingStorage()
		expect(() => recordVisit(storage, 'stadt/annaeherung')).not.toThrow()
	})
})

describe('visitedAt', () => {
	it('is undefined before any visit', () => {
		const storage = createFakeStorage()
		expect(visitedAt(storage, 'stadt/annaeherung')).toBeUndefined()
	})

	it('returns the time a page was recorded', () => {
		const storage = createFakeStorage()
		vi.useFakeTimers()
		vi.setSystemTime(1000)
		recordVisit(storage, 'stadt/annaeherung')
		vi.useRealTimers()

		expect(visitedAt(storage, 'stadt/annaeherung')).toBe(1000)
	})

	it('reads as undefined, and never throws, from a blocked or throwing storage', () => {
		const storage = createThrowingStorage()
		expect(() => visitedAt(storage, 'stadt/annaeherung')).not.toThrow()
		expect(visitedAt(storage, 'stadt/annaeherung')).toBeUndefined()
	})
})

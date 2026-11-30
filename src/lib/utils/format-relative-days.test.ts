import { describe, expect, it } from 'vitest'

import { formatRelativeDays } from './format-relative-days'

const DAY_MS = 24 * 60 * 60 * 1000
const now = Date.UTC(2026, 10, 29)

describe('formatRelativeDays', () => {
	it('reads "heute" for a visit just now', () => {
		expect(formatRelativeDays(now, now)).toBe('heute')
	})

	it('reads "gestern" for a visit one day ago', () => {
		expect(formatRelativeDays(now - DAY_MS, now)).toBe('gestern')
	})

	it('reads "vor n Tagen" for a visit several days ago', () => {
		expect(formatRelativeDays(now - 3 * DAY_MS, now)).toBe('vor 3 Tagen')
	})

	it('rounds to the nearest whole day', () => {
		expect(formatRelativeDays(now - 3.4 * DAY_MS, now)).toBe('vor 3 Tagen')
		expect(formatRelativeDays(now - 3.6 * DAY_MS, now)).toBe('vor 4 Tagen')
	})
})

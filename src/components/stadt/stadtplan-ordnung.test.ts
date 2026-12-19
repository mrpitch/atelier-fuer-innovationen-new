import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { buildContentGraph } from '@/lib/content'

import { ortIsViertel, stadtplanOrdnung } from './stadtplan-ordnung'

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__')

describe('stadtplanOrdnung', () => {
	it('reads the 8 Viertel and the Zentrum in the order 1 2 3 / 8 Z 4 / 7 6 5', () => {
		const graph = buildContentGraph(path.join(fixturesDir, 'stadtplan-valid'))

		const ordnung = stadtplanOrdnung(graph.viertel, graph.zentrum)

		const [v1, v2, v3, v4, v5, v6, v7, v8] = graph.viertel
		expect(ordnung).toEqual([v1, v2, v3, v8, graph.zentrum, v4, v7, v6, v5])
	})

	it('leaves a slot undefined when there is no Zentrum', () => {
		const graph = buildContentGraph(path.join(fixturesDir, 'stadtplan-valid'))

		const ordnung = stadtplanOrdnung(graph.viertel, undefined)

		expect(ordnung[4]).toBeUndefined()
	})
})

describe('ortIsViertel', () => {
	it('narrows a Viertel true and the Zentrum false', () => {
		const graph = buildContentGraph(path.join(fixturesDir, 'stadtplan-valid'))
		const [viertel] = graph.viertel
		if (!viertel || !graph.zentrum) throw new Error('fixture missing a Viertel or the Zentrum')

		expect(ortIsViertel(viertel)).toBe(true)
		expect(ortIsViertel(graph.zentrum)).toBe(false)
	})
})

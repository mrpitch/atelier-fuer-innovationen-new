import { describe, expect, it } from 'vitest'

import { mitwirkende } from './mitwirkende'
import type { Aufsatz } from './types'

function aufsatz(title: string, description: string, viertelId = 'stadt/wertschoepfung') {
	return {
		id: `bibliothek/aufsaetze/${title}`,
		title,
		description,
		viertelId,
		url: `/${title}`,
	} as Aufsatz
}

describe('mitwirkende', () => {
	it('keeps only person Aufsätze of the Viertel Wertschöpfung, split into Team and Partner', () => {
		const result = mitwirkende([
			aufsatz('Zora', 'Mitwirkende Zora: Werkstudentin.'),
			aufsatz('Anna Beck', 'Partner Anna Beck, Berlin: Zeichnungen für Xenia.'),
			aufsatz('Projektgeschichte', 'Die Arbeitsschwerpunkte des Projekts.'),
			aufsatz('Fremd', 'Mitwirkender Fremd: Anderes Viertel.', 'stadt/zukunft'),
		])

		expect(result.map((p) => [p.name, p.gruppe, p.aufgabe])).toEqual([
			['Anna Beck', 'partner', 'Zeichnungen für Xenia'],
			['Zora', 'team', 'Werkstudentin'],
		])
	})

	it('sorts by name with German collation and links to the Aufsatz', () => {
		const result = mitwirkende([
			aufsatz('Udo', 'Mitwirkender Udo: A.'),
			aufsatz('Ärmel', 'Mitwirkender Ärmel: B.'),
			aufsatz('Zeno', 'Mitwirkender Zeno: C.'),
		])

		expect(result.map((p) => p.name)).toEqual(['Ärmel', 'Udo', 'Zeno'])
		expect(result[0].url).toBe('/Ärmel')
	})
})

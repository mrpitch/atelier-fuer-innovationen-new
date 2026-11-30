import { describe, expect, it } from 'vitest'

import { bibliothekTypHref, parseBibliothekTyp } from './bibliothek-typ'

describe('parseBibliothekTyp', () => {
	it('maps the three real query values to their kind', () => {
		expect(parseBibliothekTyp('aufsatz')).toBe('aufsatz')
		expect(parseBibliothekTyp('dossier')).toBe('dossier')
		expect(parseBibliothekTyp('mosaik')).toBe('mosaikBaustein')
	})

	it('falls back to "alle" for no `typ` and for an unknown value (issue #182)', () => {
		expect(parseBibliothekTyp(null)).toBe('alle')
		expect(parseBibliothekTyp('literatur')).toBe('alle')
		expect(parseBibliothekTyp('')).toBe('alle')
	})
})

describe('bibliothekTypHref', () => {
	it('is the Bibliothek-Liste’s own URL for "alle", and a shareable `?typ=` address for the rest', () => {
		expect(bibliothekTypHref('/bibliothek', 'alle')).toBe('/bibliothek')
		expect(bibliothekTypHref('/bibliothek', 'dossier')).toBe('/bibliothek?typ=dossier')
		expect(bibliothekTypHref('/bibliothek', 'mosaikBaustein')).toBe('/bibliothek?typ=mosaik')
	})
})

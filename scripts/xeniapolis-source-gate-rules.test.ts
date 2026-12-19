import { describe, expect, it } from 'vitest'

import {
	findSourceFinding,
	isNavigationLine,
	liveCompanion,
	normalizeText,
	pageCoverage,
	rowsToCompare,
	rowsWithoutNote,
	sourceFileProblems,
	splitSentences,
} from './xeniapolis-source-gate-rules'

describe('isNavigationLine', () => {
	it('recognizes the issue’s own "Zurück / Nächste" pager line, as plain text', () => {
		expect(isNavigationLine('Zurück / Nächste')).toBe(true)
	})

	it('recognizes a markdown pager line regardless of link text', () => {
		expect(isNavigationLine('[Zurück](./a.html) · [Nächste](./b.html)')).toBe(true)
	})

	it('recognizes a Menü link list as navigation chrome', () => {
		expect(
			isNavigationLine(
				'[Startseite](./start.html) · [Viertel](./viertel.html) · [Rundgänge](./rundgaenge.html)',
			),
		).toBe(true)
	})

	it('does not flag a real sentence that only starts with a nav word', () => {
		expect(isNavigationLine('Zurück blieb nur die Erinnerung an die Ausstellung.')).toBe(false)
	})

	it('does not flag a real sentence that carries an inline link', () => {
		expect(isNavigationLine('Mehr dazu finden Sie [hier](./mehr.html).')).toBe(false)
	})

	it('does not flag blank lines', () => {
		expect(isNavigationLine('   ')).toBe(false)
	})
})

describe('splitSentences', () => {
	it('splits normalized sentences and excludes navigation lines', () => {
		const body = [
			'[Zurück](./a.html) · [Nächste](./b.html)',
			'',
			'Dies ist der erste Satz. Dies ist der zweite Satz!',
		].join('\n')
		expect(splitSentences(body)).toEqual(['Dies ist der erste Satz.', 'Dies ist der zweite Satz!'])
	})

	it('drops a heading line and strips markdown decoration before splitting', () => {
		const body = '# Überschrift\n\nEin **wichtiger** Satz mit einem [Link](./ziel.html).'
		expect(splitSentences(body)).toEqual(['Ein wichtiger Satz mit einem Link.'])
	})

	it('returns an empty list for a body that is only navigation chrome', () => {
		expect(splitSentences('Zurück / Nächste')).toEqual([])
	})

	it('drops an MDX import declaration, code rather than prose', () => {
		const body = [
			"import { Tour } from '@/components/tour'",
			'',
			"import { Illu } from '@/components/illus'",
			'',
			'Dies ist der erste Satz.',
		].join('\n')
		expect(splitSentences(body)).toEqual(['Dies ist der erste Satz.'])
	})
})

describe('normalizeText', () => {
	it('collapses whitespace and strips markdown emphasis and tags', () => {
		expect(normalizeText('Ein  <Illu slug="x">  *betonter*   Satz.')).toBe('Ein betonter Satz.')
	})

	it('keeps a link whose own label holds a nested [sic], dropping only the href', () => {
		expect(normalizeText('[eine welt: Atelier uznd [sic] Innovatoren](/alt/pfad)')).toBe(
			'eine welt: Atelier uznd [sic] Innovatoren',
		)
	})

	it('strips a JSX/MDX comment, invisible once rendered', () => {
		expect(normalizeText('{/* editorial */} Satz.')).toBe('Satz.')
	})
})

describe('pageCoverage', () => {
	it('reports full coverage when the target carries every source sentence', () => {
		const source = 'Satz eins. Satz zwei.'
		const target = 'Satz zwei. Satz eins.'
		expect(pageCoverage(source, target)).toEqual({
			totalSentences: 2,
			missingSentences: [],
			coveragePercent: 100,
		})
	})

	it('lists a sentence the target drops, in source order', () => {
		const source = 'Satz eins. Satz zwei fehlt im Ziel.'
		const target = 'Satz eins.'
		const coverage = pageCoverage(source, target)
		expect(coverage.missingSentences).toEqual(['Satz zwei fehlt im Ziel.'])
		expect(coverage.coveragePercent).toBe(50)
	})

	it('treats a source page of pure navigation chrome as full coverage', () => {
		expect(pageCoverage('Zurück / Nächste', '')).toEqual({
			totalSentences: 0,
			missingSentences: [],
			coveragePercent: 100,
		})
	})

	it('does not count a navigation line the target correctly drops as missing', () => {
		const source = ['[Zurück](./a.html) · [Nächste](./b.html)', '', 'Satz eins.'].join('\n')
		const target = 'Satz eins.'
		expect(pageCoverage(source, target)).toEqual({
			totalSentences: 1,
			missingSentences: [],
			coveragePercent: 100,
		})
	})
})

describe('rowsToCompare', () => {
	const row = (overrides: Partial<Parameters<typeof findSourceFinding>[0]> = {}) => ({
		source: '/q/beispiel.html',
		status: 'migrated' as const,
		sourceFile: 'docs/xeniapolis/beispiel.mdx',
		target: { kind: 'seite' as const, id: 'beispiel' },
		viertel: null,
		note: '',
		unclear: null,
		...overrides,
	})

	it('keeps a row whose target is written and which carries a source file', () => {
		const table = { rows: [row()] }
		expect(rowsToCompare(table, new Set(['beispiel']))).toEqual([row()])
	})

	it('drops a row whose target was never written', () => {
		const table = { rows: [row()] }
		expect(rowsToCompare(table, new Set())).toEqual([])
	})

	it('drops a row with no source file', () => {
		const table = { rows: [row({ sourceFile: null })] }
		expect(rowsToCompare(table, new Set(['beispiel']))).toEqual([])
	})

	it('drops a row with no target', () => {
		const table = { rows: [row({ target: null })] }
		expect(rowsToCompare(table, new Set(['beispiel']))).toEqual([])
	})
})

describe('findSourceFinding', () => {
	const row = {
		source: '/q/beispiel.html',
		status: 'migrated' as const,
		sourceFile: 'docs/xeniapolis/beispiel.mdx',
		target: { kind: 'seite' as const, id: 'beispiel' },
		viertel: null,
		note: '',
		unclear: null,
	}

	it('returns undefined once the target carries every source sentence (full coverage)', () => {
		expect(findSourceFinding(row, 'Satz eins.', 'Satz eins.')).toBeUndefined()
	})

	it('reports a missing sentence with no exception when the row has no unclear note (a hit)', () => {
		const finding = findSourceFinding(row, 'Satz eins. Satz zwei fehlt.', 'Satz eins.')
		expect(finding).toEqual({
			source: '/q/beispiel.html',
			sourceFile: 'docs/xeniapolis/beispiel.mdx',
			target: { kind: 'seite', id: 'beispiel' },
			exception: null,
			totalSentences: 2,
			missingSentences: ['Satz zwei fehlt.'],
			coveragePercent: 50,
		})
	})

	it('carries the row’s own unclear note as the exception justification', () => {
		const exceptionRow = { ...row, unclear: 'Ein Dossier listet Einträge ohne eigenen Textkörper.' }
		const finding = findSourceFinding(exceptionRow, 'Satz eins. Satz zwei fehlt.', 'Satz eins.')
		expect(finding?.exception).toBe('Ein Dossier listet Einträge ohne eigenen Textkörper.')
	})
})

describe('sourceFileProblems', () => {
	const sourceRow = (source: string, sourceFile: string | null) =>
		({
			source,
			status: 'deferred',
			sourceFile,
			target: null,
			viertel: null,
			note: 'x',
			unclear: null,
		}) as const

	it('reports nothing when every sourceFile exists and every file has a row', () => {
		const rows = [sourceRow('/a.html', 'dir/a.mdx'), sourceRow('/n.html', null)]
		expect(
			sourceFileProblems({ rows }, (file) => file === 'dir/a.mdx', new Set(['dir/a.mdx'])),
		).toEqual([])
	})

	it('reports a sourceFile that does not exist', () => {
		const rows = [sourceRow('/a.html', 'dir/a.mdx')]
		expect(sourceFileProblems({ rows }, () => false, new Set())).toEqual([
			'/a.html: source file dir/a.mdx is missing',
		])
	})

	it('reports a file in the source folder that no row names', () => {
		const rows = [sourceRow('/a.html', 'dir/a.mdx')]
		expect(
			sourceFileProblems({ rows }, () => true, new Set(['dir/a.mdx', 'dir/stray.mdx'])),
		).toEqual(['dir/stray.mdx: source file has no mapping row'])
	})

	it('accepts a .live.txt companion next to a named source file', () => {
		const rows = [sourceRow('/a.html', 'dir/a.mdx')]
		expect(
			sourceFileProblems({ rows }, () => true, new Set(['dir/a.mdx', 'dir/a.live.txt'])),
		).toEqual([])
	})

	it('reports a .live.txt companion whose source file no row names', () => {
		const rows = [sourceRow('/a.html', 'dir/a.mdx')]
		expect(
			sourceFileProblems({ rows }, () => true, new Set(['dir/a.mdx', 'dir/b.live.txt'])),
		).toEqual(['dir/b.live.txt: source file has no mapping row'])
	})

	it('accepts several rows that share one source file', () => {
		const rows = [sourceRow('/a.html', 'dir/a.mdx'), sourceRow('/b.html', 'dir/a.mdx')]
		expect(
			sourceFileProblems({ rows }, (file) => file === 'dir/a.mdx', new Set(['dir/a.mdx'])),
		).toEqual([])
	})
})

describe('rowsWithoutNote', () => {
	it('lists a row without a sourceFile and without a note', () => {
		const rows = [
			{ source: '/c.html', status: 'chrome', sourceFile: null, note: '  ' },
			{ source: '/d.html', status: 'chrome', sourceFile: null, note: 'Chrome.' },
			{ source: '/e.html', status: 'deferred', sourceFile: 'x.mdx', note: '' },
		] as const
		expect(rowsWithoutNote({ rows: rows as never }).map((row) => row.source)).toEqual(['/c.html'])
	})
})

describe('liveCompanion', () => {
	it('names the .live.txt file beside an .mdx source file', () => {
		expect(liveCompanion('docs/x/kontexte/index.mdx')).toBe('docs/x/kontexte/index.live.txt')
	})

	it('has no companion for a file that is not .mdx', () => {
		expect(liveCompanion('docs/x/a.live.txt')).toBeNull()
	})
})

import { describe, expect, it } from 'vitest'

import {
	findSourceFinding,
	isNavigationLine,
	liveCompanion,
	normalizeText,
	pageCoverage,
	pageText,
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

	it('recognizes a numbered link-list entry as navigation chrome (issue #245)', () => {
		expect(isNavigationLine('- 1.4. [Die Mission des Hl. Franziskus](/docs/x/ewelt1d)')).toBe(true)
	})

	it('does not flag a bullet that carries real prose', () => {
		expect(isNavigationLine('- Ein Satz mit [Link](./x.html) und eigenem Text.')).toBe(false)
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
			excusedSentences: [],
			unexcusedSentences: ['Satz zwei fehlt.'],
			coveragePercent: 50,
		})
	})

	it('carries the row’s own unclear note as the exception justification', () => {
		const exceptionRow = { ...row, unclear: 'Ein Dossier listet Einträge ohne eigenen Textkörper.' }
		const finding = findSourceFinding(exceptionRow, 'Satz eins. Satz zwei fehlt.', 'Satz eins.')
		expect(finding?.exception).toBe('Ein Dossier listet Einträge ohne eigenen Textkörper.')
	})
})

describe('findSourceFinding exceptions (issue #245)', () => {
	const row = {
		source: '/q/beispiel.html',
		status: 'migrated' as const,
		sourceFile: 'docs/xeniapolis/beispiel.mdx',
		target: { kind: 'seite' as const, id: 'beispiel' },
		viertel: null,
		note: '',
		unclear: 'Der Hinweis "Satz zwei fehlt." steht nur auf der alten Seite.',
	}

	it('excuses a missing sentence the note quotes and leaves the rest unexcused', () => {
		const finding = findSourceFinding(
			row,
			'Satz eins. Satz zwei fehlt. Satz drei fehlt.',
			'Satz eins.',
		)
		expect(finding?.excusedSentences).toEqual(['Satz zwei fehlt.'])
		expect(finding?.unexcusedSentences).toEqual(['Satz drei fehlt.'])
	})

	it('matches the quote after normalizing markdown, case of quotes and whitespace', () => {
		const quoted = { ...row, unclear: 'Der Satz »Satz  zwei\nfehlt.« ist Chrome.' }
		const finding = findSourceFinding(quoted, 'Satz eins. **Satz zwei** fehlt.', 'Satz eins.')
		expect(finding?.unexcusedSentences).toEqual([])
	})

	it('does not excuse anything when the row has no unclear note', () => {
		const finding = findSourceFinding(
			{ ...row, unclear: null },
			'Satz eins. Satz zwei fehlt.',
			'Satz eins.',
		)
		expect(finding?.unexcusedSentences).toEqual(['Satz zwei fehlt.'])
	})

	it('excuses a sentence a sibling target of the same source file carries', () => {
		const shared = { ...row, unclear: 'Eine Datei fasst 2 Ziel-Dokumente zusammen.' }
		const finding = findSourceFinding(shared, 'Satz eins. Satz zwei.', 'Satz eins.', ['Satz zwei.'])
		expect(finding?.excusedSentences).toEqual(['Satz zwei.'])
		expect(finding?.unexcusedSentences).toEqual([])
	})

	it('does not excuse a sentence no sibling carries, even with a note', () => {
		const shared = { ...row, unclear: 'Eine Datei fasst 2 Ziel-Dokumente zusammen.' }
		const finding = findSourceFinding(shared, 'Satz eins. Satz zwei.', 'Satz eins.', [
			'Anderer Satz.',
		])
		expect(finding?.unexcusedSentences).toEqual(['Satz zwei.'])
	})
})

describe('what a page carries (issue #245)', () => {
	it('counts a frontmatter string as text on the page', () => {
		const text = pageText({ steckbrief: { prozessansatz: 'Chancen denken lernen!' } }, 'Satz eins.')
		expect(pageCoverage('Prozeßansatz: Chancen denken lernen!', text).missingSentences).toEqual([])
	})

	it('finds a source run-on line by line, with headings, case and [sic] ignored', () => {
		const source =
			'Konzept:\nvolkswirtschaftlich richtig rechnen!\nGestaltungsschwerpunkt für Städte'
		const target =
			'## Gestaltungsschwerpunkt für Städte\n\nVolkswirtschaftlich richtig rechnen [sic]!'
		expect(pageCoverage(source, target).missingSentences).toEqual([])
	})

	it('still reports a run-on when one of its lines is on no page', () => {
		const coverage = pageCoverage('Konzept:\nEine Zeile\nEine fehlende Zeile', 'Eine Zeile.')
		expect(coverage.missingSentences).toEqual(['Konzept: Eine Zeile Eine fehlende Zeile'])
	})

	it('treats a blockquote as the same sentence as the plain line', () => {
		expect(pageCoverage('Ein Satz.', '> **_Ein Satz._**').missingSentences).toEqual([])
	})

	it('ends a sentence at a closing quote and ignores an <include> directive', () => {
		const body = '"Ein Zitat."\n<include>a.mdx#b</include>\nDanach.'
		expect(splitSentences(body)).toEqual(['"Ein Zitat."', 'Danach.'])
	})

	it('ignores footnote numerals and quotation marks when comparing', () => {
		const coverage = pageCoverage('Er sagte "Ja" (12).', 'Er sagte Ja.')
		expect(coverage.missingSentences).toEqual([])
	})

	it('excuses a sentence whose lines are quoted by the note or sit on the target', () => {
		const row = {
			source: '/q/a.html',
			status: 'migrated' as const,
			sourceFile: 'a.mdx',
			target: { kind: 'seite' as const, id: 'a' },
			viertel: null,
			note: '',
			unclear: 'Die Zeile "Stadtviertel der Führung" steht als Frontmatter-Feld.',
		}
		const finding = findSourceFinding(row, 'Stadtviertel der Führung\nEin Satz.', 'Ein Satz.')
		expect(finding?.unexcusedSentences).toEqual([])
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

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { Aufsatz, BibliothekEintrag, Dossier, Seite } from '@/lib/content'

import { BibliothekInhalt } from './bibliothek-inhalt'
import { countBibliothekEintraege } from './bibliothek-typ'

const seite: Seite = {
	id: 'bibliothek',
	url: '/bibliothek',
	title: 'Bibliothek',
	description: 'Platzhalter für Tests.',
	body: '',
	draft: false,
}

const aufsatz: Aufsatz = {
	id: 'bibliothek/aufsaetze/ein-aufsatz',
	url: '/bibliothek/ein-aufsatz',
	title: 'Ein Aufsatz',
	description: 'Aufsatz-Teaser.',
	body: '',
	draft: false,
	viertelId: 'stadt/ein-viertel',
	jahr: 1995,
	readingTimeMinutes: 24,
}

const dossier: Dossier = {
	id: 'bibliothek/dossiers/ein-dossier',
	url: '/bibliothek/ein-dossier',
	title: 'Ein Dossier',
	description: 'Dossier-Teaser.',
	body: '',
	draft: false,
	typ: 'Ausstellung',
	zeitraum: 'März 1995',
	inhalt: [{ nummer: 1, titel: 'Erste Seite', typ: 'Originalseite' }],
	umfang: '1 Originalseite',
}

const entries: readonly BibliothekEintrag[] = [
	{ nummer: 1, kind: 'dossier', document: dossier },
	{ nummer: 2, kind: 'aufsatz', document: aufsatz },
]

// Each row's own opening `<li>` tag, in document order, so a test can check
// whether a specific row carries the `hidden` attribute without depending
// on where in the row's own markup its title text happens to sit.
function listRows(html: string): string[] {
	return [...html.matchAll(/<li[^>]*data-slot="bibliothek-listen-eintrag"[^>]*>/g)].map(
		(match) => match[0],
	)
}

function render(typ: 'alle' | 'aufsatz' | 'dossier' | 'mosaikBaustein', ownEntries = entries) {
	return renderToStaticMarkup(
		<BibliothekInhalt
			typ={typ}
			seite={seite}
			breadcrumbsBase={[
				{ id: '', url: '/', title: 'Start' },
				{ id: 'bibliothek', url: '/bibliothek', title: 'Bibliothek' },
			]}
			counts={countBibliothekEintraege(ownEntries)}
			entries={ownEntries}
			alleIntro={<p>Alle-Einführung.</p>}
		/>,
	)
}

describe('BibliothekInhalt', () => {
	it('shows every row under "Alle", none of them hidden (user stories 3, 5)', () => {
		const html = render('alle')
		const rows = listRows(html)

		expect(rows).toHaveLength(2)
		expect(rows.every((row) => !row.includes('hidden'))).toBe(true)
		expect(html).toContain('Ein Dossier')
		expect(html).toContain('Ein Aufsatz')
	})

	it('hides every row that is not a Dossier under the Dossiers tab, and follows the eyebrow, title and heading (user stories 2, 3, 9)', () => {
		const html = render('dossier')
		const [dossierRow, aufsatzRow] = listRows(html)

		expect(listRows(html)).toHaveLength(2)
		expect(dossierRow).not.toContain('hidden')
		expect(aufsatzRow).toContain('hidden')

		expect(html).toContain('BIBLIOTHEK · 1 DOSSIER')
		expect(html).toContain('>Dossiers<')
		expect(html).toContain('Alle Dossiers')
	})

	it("adds the tab's own breadcrumb after Bibliothek when a tab other than Alle is selected (user story 1)", () => {
		const html = render('dossier')

		expect(html.indexOf('Bibliothek')).toBeLessThan(html.indexOf('Dossiers'))
	})

	it('omits the list entirely instead of rendering an empty one (issue #182, "the omitted empty list")', () => {
		const html = render('alle', [])

		expect(html).not.toContain('<ul')
		expect(html).not.toContain('data-slot="bibliothek-listen-eintrag"')
	})
})

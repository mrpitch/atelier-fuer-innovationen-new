// The mapping rules of the Xeniapolis importer (issue #172): one inventory
// record of the old repo in, one table row out. Pure: no file system access,
// so import-xeniapolis.mts feeds it the inventory and the source titles.
//
// The status and the target type follow #170: Zentrum, eight Viertel, the
// Leitthema "Eine Welt für morgen" as Kapitel with Abschnitte, the tours as
// Rundgänge with Stationen, the Wertschöpfung essays and bios as Aufsätze. The
// Bibliothek (Medienspiegel, Präsentationen, Telepolis) and the MOSAIK pages
// are deferred with a target proposal, the Idee page is excluded.

import type { ContentKind } from '../src/lib/content/index'
import { kindOfPath } from '../src/lib/content/index'

export type Status =
	'migrated' | 'deferred' | 'excluded' | 'chrome' | 'http-error' | 'under-construction' | 'unmapped'

export interface InventoryRecord {
	url: string
	title: string
	targetPath: string
	disposition: string
	notes: string
}

export interface Target {
	kind: ContentKind
	id: string
}

export interface Row {
	source: string
	status: Status
	sourceFile: string | null
	target: Target | null
	viertel: string | null
	note: string
	unclear: string | null
}

// Viertel in their `stadt/meta.json` order: Kapitel n of the Leitthema is set
// in Viertel n.
const VIERTEL = [
	{ code: 'ann', slug: 'annaeherung' },
	{ code: 'mar', slug: 'maerkte-kooperation' },
	{ code: 'kon', slug: 'kontexte' },
	{ code: 'ins', slug: 'inszenierung' },
	{ code: 'zuk', slug: 'zukunft' },
	{ code: 'wer', slug: 'wertschoepfung' },
	{ code: 'pot', slug: 'potenziale' },
	{ code: 'fue', slug: 'fuehrung' },
]

const LEITTHEMA_DIR = 'leitthema'
const RUNDGAENGE_DIR = 'rundgaenge'
const AUFSATZ_DIR = 'bibliothek/aufsaetze'
const PERSON_DIR = 'mitwirkende'
const DOSSIER_DIR = 'bibliothek/dossiers'
const MOSAIK_DIR = 'bibliothek/mosaik-bausteine'

const DOSSIER_PRESSE = `${DOSSIER_DIR}/xenia-im-spiegel-der-presse`
const DOSSIER_CEBIT = `${DOSSIER_DIR}/xenia-auf-der-cebit-95`
const DOSSIER_TELEPOLIS = `${DOSSIER_DIR}/xenia-in-telepolis-95`
const DOSSIER_PRAESENTATIONEN = `${DOSSIER_DIR}/praesentationen`

// The written Stationen of "Besuch im Zentrum", one per Viertel in source
// order (/ann/besuch1-8.html): their folder slugs are fixed by the content
// tree and rundgaenge/besuch-im-zentrum/meta.json, not derived from the
// source section titles ("Das Viertel der Annäherung …").
const BESUCH_STATION_SLUGS = [
	'in-der-annaeherung',
	'maerkte-kooperation',
	'kontexte',
	'in-der-inszenierung',
	'zukunft',
	'wertschoepfung',
	'potenziale',
	'fuehrung',
]

// The one "Erste Annäherung" Station whose written folder isn't named after
// its source file (xeniapolis-written-pages.md: the existing slug was kept).
const KURZUEBERBLICK_STATION_SLUGS: Record<string, string> = {
	'/ann/kurzueb5.html': 'netzwerk-der-wissensstaedte',
}

// The one Mosaik-Baustein whose pre-existing scaffold folder (predating #170,
// xeniapolis-gate-rules.ts) isn't named after its own source title's slug
// ("Kondratieff's Zyklen" → "kondratieffs-zyklen"): kept the existing folder,
// the same reasoning as KURZUEBERBLICK_STATION_SLUGS above.
const MOSAIK_BAUSTEIN_SLUGS: Record<string, string> = {
	'/pot/msk02.html': 'kondratieff-zyklen',
}

const UMLAUTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }

function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/[äöüß]/g, (char) => UMLAUTS[char] ?? char)
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/&[a-z]+;/g, ' ')
		.replace(/['’´`]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
}

// Hands out one slug per name within a namespace; a repeat gets `-2`, `-3`, in
// the order the rows are mapped, so the table stays stable between runs.
class Slugs {
	private readonly taken = new Map<string, Set<string>>()
	private readonly byKey = new Map<string, string>()

	reserve(namespace: string, slug: string): void {
		this.set(namespace).add(slug)
	}

	// One slug per key: a second page of the same source file gets the first's.
	claimOnce(key: string, namespace: string, base: string): string {
		const known = this.byKey.get(key)
		if (known !== undefined) return known
		const slug = this.claim(namespace, base)
		this.byKey.set(key, slug)
		return slug
	}

	claim(namespace: string, base: string): string {
		const set = this.set(namespace)
		let slug = base
		for (let n = 2; set.has(slug); n += 1) slug = `${base}-${n}`
		set.add(slug)
		return slug
	}

	private set(namespace: string): Set<string> {
		let set = this.taken.get(namespace)
		if (set === undefined) {
			set = new Set()
			this.taken.set(namespace, set)
		}
		return set
	}
}

export interface MapContext {
	// Frontmatter title of a source file, or undefined when it has none.
	sourceTitle(sourceFile: string): string | undefined
}

interface Decision {
	status: Status
	target: Target | null
	viertel?: string
	note: string
	unclear?: string
}

function baseName(file: string): string {
	return file.replace(/^.*\//, '').replace(/\.mdx$/, '')
}

function afterColon(title: string): string {
	return title.replace(/^[^:]*:\s*/, '')
}

function viertelId(index: number): string {
	return `stadt/${VIERTEL[index].slug}`
}

export function mapInventory(records: readonly InventoryRecord[], context: MapContext): Row[] {
	const slugs = new Slugs()
	// The Bibliothek's three kinds share one flat URL namespace (ADR-0005), so
	// the existing Dossier slugs are taken before any Aufsatz or Mosaik-Baustein
	// asks for one.
	for (const id of [DOSSIER_PRESSE, DOSSIER_CEBIT, DOSSIER_TELEPOLIS, DOSSIER_PRAESENTATIONEN]) {
		slugs.reserve('bibliothek', baseName(id))
	}

	// A Kapitel's slug comes from its own page and is shared by its Abschnitte.
	const kapitelSlugs = new Map<number, string>()
	for (const record of records) {
		const chapter = /^\/kon\/ewelt([1-8])\.html$/.exec(pathOf(record))
		if (chapter)
			kapitelSlugs.set(Number(chapter[1]) - 1, slugify(record.title.replace(/^\d+:\s*/, '')))
	}

	const sorted = [...records].sort((a, b) =>
		pathOf(a) < pathOf(b) ? -1 : pathOf(a) > pathOf(b) ? 1 : 0,
	)
	const rows = sorted.map((record) => {
		const source = pathOf(record)
		const sourceFile = record.targetPath === '' ? null : record.targetPath
		const decision = decide(record, source, sourceFile, { context, slugs, kapitelSlugs })
		return {
			source,
			status: decision.status,
			sourceFile,
			target: decision.target,
			viertel: decision.viertel ?? null,
			note: decision.note,
			unclear: decision.unclear ?? null,
		} satisfies Row
	})

	return flagSharedFiles(rows)
}

function pathOf(record: InventoryRecord): string {
	return new URL(record.url).pathname
}

function inventoryStatus(record: InventoryRecord): Status | undefined {
	switch (record.disposition) {
		case 'chrome':
		case 'http-error':
		case 'under-construction':
			return record.disposition
		default:
			return undefined
	}
}

interface State {
	context: MapContext
	slugs: Slugs
	kapitelSlugs: Map<number, string>
}

function decide(
	record: InventoryRecord,
	source: string,
	sourceFile: string | null,
	state: State,
): Decision {
	// The one shared "under construction" page has no content of its own (#241).
	if (source === '/baustelle.html') {
		return {
			status: 'excluded',
			target: null,
			note: 'Geteilte Under-construction-Seite, kein Inhalt.',
		}
	}
	const kept = inventoryStatus(record)
	if (kept !== undefined) {
		return { status: kept, target: null, note: record.notes === '—' ? '' : record.notes }
	}

	const decision = decideContent(record, source, sourceFile, state)
	if (decision === undefined) {
		return { status: 'unmapped', target: null, note: 'Keine Regel für diese Quellseite.' }
	}
	return decision
}

function decideContent(
	record: InventoryRecord,
	source: string,
	sourceFile: string | null,
	state: State,
): Decision | undefined {
	const { context, slugs, kapitelSlugs } = state
	let match: RegExpExecArray | null

	if (source === '/zen/zenstart.html') {
		return {
			status: 'migrated',
			target: { kind: 'zentrum', id: 'stadt/zentrum' },
			note: 'Zentrum.',
		}
	}
	if (source === '/zen/impress.html') {
		return {
			status: 'excluded',
			target: null,
			note: 'Impressum wird neu geschrieben, nicht aus der Quelle übernommen (außerhalb von #170).',
		}
	}

	// <code>/<code>start.html: the Viertel's own page.
	match = /^\/([a-z]{3})\/\1start\.html$/.exec(source)
	if (match) {
		const index = VIERTEL.findIndex((viertel) => viertel.code === match![1])
		if (index >= 0) {
			return {
				status: 'migrated',
				target: { kind: 'viertel', id: viertelId(index) },
				note: 'Startseite des Viertels.',
			}
		}
	}

	// Leitthema: ewelt<n> is Kapitel n, ewelt<n><a-h> its Abschnitt.
	match = /^\/kon\/ewelt([1-8])([a-h])?\.html$/.exec(source)
	if (match) {
		const index = Number(match[1]) - 1
		const kapitel = `${LEITTHEMA_DIR}/${kapitelSlugs.get(index) ?? `kapitel-${index + 1}`}`
		if (match[2] === undefined) {
			return {
				status: 'migrated',
				target: { kind: 'kapitel', id: kapitel },
				viertel: viertelId(index),
				note: `Kapitel ${index + 1} des Leitthemas, gesetzt im Viertel ${VIERTEL[index].slug}.`,
			}
		}
		const slug = slugs.claim(kapitel, slugify(record.title.replace(/^\d+\.\d+:\s*/, '')))
		return {
			status: 'migrated',
			target: { kind: 'abschnitt', id: `${kapitel}/${slug}` },
			viertel: viertelId(index),
			note: `Abschnitt ${index + 1}.${match[2].charCodeAt(0) - 96} des Leitthemas.`,
		}
	}

	// Rundgang "Besuch im Zentrum": besuch1-8 are Stationen, besuch9 the Überblick.
	match = /^\/ann\/besuch(\d)\.html$/.exec(source)
	if (match) {
		if (match[1] === '9') {
			return {
				status: 'migrated',
				target: { kind: 'rundgang', id: `${RUNDGAENGE_DIR}/besuch-im-zentrum` },
				note: 'Überblick des Rundgangs.',
			}
		}
		const rundgang = `${RUNDGAENGE_DIR}/besuch-im-zentrum`
		return {
			status: 'migrated',
			target: {
				kind: 'station',
				id: `${rundgang}/${slugs.claim(rundgang, BESUCH_STATION_SLUGS[Number(match[1]) - 1] ?? slugify(afterColon(record.title)))}`,
			},
			note: 'Station des Rundgangs Besuch im Zentrum.',
		}
	}

	// Rundgang "Erste Annäherung": the Station is named after its target file.
	match = /^\/ann\/kurzueb\d\.html$/.exec(source)
	if (match && sourceFile !== null) {
		const rundgang = `${RUNDGAENGE_DIR}/erste-annaeherung`
		return {
			status: 'migrated',
			target: {
				kind: 'station',
				id: `${rundgang}/${slugs.claim(rundgang, KURZUEBERBLICK_STATION_SLUGS[source] ?? baseName(sourceFile))}`,
			},
			note: 'Station des Rundgangs Erste Annäherung.',
		}
	}

	if (source === '/ann/umgeb1.html') {
		return {
			status: 'migrated',
			target: { kind: 'rundgang', id: `${RUNDGAENGE_DIR}/besuch-in-der-umgebung` },
			note: 'Überblick des Rundgangs Besuch in der Umgebung.',
			unclear:
				'Die Quelle kennt für diesen Rundgang nur die Überblicksseite, keine Stationsseiten.',
		}
	}

	// "Die Stadtviertel": viertel0 the Zentrum, viertel1-8 the Viertel, viertel9 the Überblick.
	match = /^\/ann\/viertel(\d)\.html$/.exec(source)
	if (match) {
		const n = Number(match[1])
		if (n === 0) {
			return {
				status: 'migrated',
				target: { kind: 'zentrum', id: 'stadt/zentrum' },
				note: 'Zentrum. Quelle der Steckbrief-Felder des Zentrums (Prozeßansatz, Konzeptionelle Hinweise, Prozeßdokument).',
				unclear: STECKBRIEF_UNCLEAR,
			}
		}
		if (n <= 8) {
			return {
				status: 'migrated',
				target: { kind: 'viertel', id: viertelId(n - 1) },
				note: 'Quelle der Steckbrief-Felder des Viertels (Prozeßansatz, Konzeptionelle Hinweise, Prozeßdokument).',
				unclear: STECKBRIEF_UNCLEAR,
			}
		}
		return {
			status: 'migrated',
			target: { kind: 'seite', id: 'stadt' },
			note: 'Überblick über die Stadtviertel: Startseite des Stadt-Bereichs.',
		}
	}

	// Wertschöpfung: the Mitwirkende overview, the essays and one Aufsatz per bio.
	if (source === '/wer/werist0.html') {
		return {
			status: 'migrated',
			target: { kind: 'seite', id: 'mitwirkende' },
			note: 'Übersicht der Mitwirkenden, Einstieg in die Bios.',
			unclear: 'Seite „Mitwirkende“ oder Aufsatz des Viertels Wertschöpfung.',
		}
	}
	if (source === '/wer/idee0.html') {
		return {
			status: 'excluded',
			target: null,
			note: 'Die Idee-Seite („Zur Entstehung der Idee der Wissensstadt“) wird in einer eigenen Session gestaltet und übernommen.',
		}
	}
	if (/^\/wer\/(gesch0|arbeit0|plan0)\.html$/.test(source) && sourceFile !== null) {
		return {
			status: 'migrated',
			target: {
				kind: 'aufsatz',
				id: `${AUFSATZ_DIR}/${slugs.claimOnce(sourceFile, 'bibliothek', baseName(sourceFile))}`,
			},
			viertel: 'stadt/wertschoepfung',
			note: 'Essay des Viertels Wertschöpfung.',
		}
	}
	if (/^\/wer\/[pw][a-z]+\.html$/.test(source) && sourceFile !== null) {
		const title = context.sourceTitle(sourceFile) ?? baseName(sourceFile)
		return {
			status: 'migrated',
			target: {
				kind: 'person',
				id: `${PERSON_DIR}/${slugs.claim('mitwirkende', slugify(title))}`,
			},
			note: 'Bio einer Person oder eines Partners.',
		}
	}

	// The Partner notice of the Xenia event in Erlangen (1997) is an Ereignis of
	// the Chronik, tied to the Thema "Netzwerk der Innovatoren".
	if (source === '/fue/netzw0.html') {
		return {
			status: 'migrated',
			target: { kind: 'ereignis', id: 'chronik/erlangen-1997' },
			note: 'Xenia-Partner im Netzwerk für Innovatoren: Ereignis Erlangen 1997 der Chronik.',
		}
	}

	// Medienspiegel (issue #233): meilen0, zeitun0 and radio0/web0 are the
	// Medienspiegel's own overview sections (medienspiegel.mdx), zeitun01-25
	// each a dedicated Zeitungsartikel; every one of them is now a written
	// Dossier-Eintrag of its own, named after its old URL's own basename. Only
	// this exact, closed set (every page the source inventory actually has):
	// a future Medienspiegel page the inventory doesn't list yet still falls
	// through to the generic `deferred` rule below.
	match = /^\/ins\/(meilen0|radio0|web0|zeitun[a-z0-9]+)\.html$/.exec(source)
	if (match) {
		if (MEDIENSPIEGEL_WRITTEN.has(match[1])) {
			return {
				status: 'migrated',
				target: { kind: 'dossierEintrag', id: `${DOSSIER_PRESSE}/${match[1]}` },
				note: 'Medienspiegel: Eintrag im Dossier „Xenia im Spiegel der Presse“.',
				...(ZEITUNGEN_ILLU_DROPPED.has(match[1]) ? { unclear: ZEITUNGEN_ILLU_UNCLEAR } : {}),
			}
		}
		return deferred(
			'dossier',
			DOSSIER_PRESSE,
			'Medienspiegel: Eintrag im Dossier „Xenia im Spiegel der Presse“.',
		)
	}
	if (/^\/ins\/cebit\d\.html$/.test(source)) {
		return deferred(
			'dossier',
			DOSSIER_CEBIT,
			'Präsentation CeBIT ’95: Eintrag im Dossier „Xenia auf der CeBIT ’95“.',
		)
	}
	if (source === '/ins/telepol0.html' || source.startsWith('/telepol/')) {
		return deferred(
			'dossier',
			DOSSIER_TELEPOLIS,
			'Telepolis: Eintrag im Dossier „Xenia in Telepolis ’95“.',
		)
	}
	if (source === '/ins/aufstz0.html') {
		return {
			status: 'migrated',
			target: { kind: 'dossier', id: DOSSIER_PRAESENTATIONEN },
			note: 'Präsentationen: Veröffentlichungsübersicht als Dossier „Präsentationen“.',
			unclear:
				'Ein Dossier listet Einträge ohne eigenen Textkörper; die Volltexte der Quellseiten dürfen weder zusammengeführt noch gekürzt werden.',
		}
	}
	// Aufsätze A (issue #231): ins/aufstz01-11, aufstz13, aufstz14 (aufstz12 is #232).
	if (/^\/ins\/aufstz(0[1-6]|08|09|1[01]|1[34])\.html$/.test(source) && sourceFile !== null) {
		const title = context.sourceTitle(sourceFile) ?? record.title
		const slug = slugs.claim('bibliothek', slugify(title.replace(/^Aufsätze:\s*/, '')))
		return {
			status: 'migrated',
			target: { kind: 'aufsatz', id: `${AUFSATZ_DIR}/${slug}` },
			viertel: viertelId(3),
			note: 'Präsentationen: Veröffentlichung als Aufsatz.',
		}
	}
	if (/^\/ins\/aufstz[a-z0-9]+\.html$/.test(source)) {
		// The inventory title of some pages was copied from a neighbour; the source file's own wins.
		const title =
			(sourceFile === null ? undefined : context.sourceTitle(sourceFile)) ?? record.title
		const slug = slugs.claim('bibliothek', slugify(title.replace(/^Aufsätze:\s*/, '')))
		return {
			...deferred(
				'aufsatz',
				`${AUFSATZ_DIR}/${slug}`,
				'Präsentationen: Veröffentlichung als Aufsatz.',
			),
			viertel: viertelId(3),
		}
	}

	// MOSAIK (issue #236): the 17 Bausteine and their Register/Literatur Seiten
	// get their real text now.
	if (/^\/pot\/msk\d+\.html$/.test(source)) {
		const title =
			(sourceFile === null ? undefined : context.sourceTitle(sourceFile)) ??
			afterColon(record.title)
		const slug = slugs.claim('bibliothek', MOSAIK_BAUSTEIN_SLUGS[source] ?? slugify(title))
		return {
			status: 'migrated',
			target: { kind: 'mosaikBaustein', id: `${MOSAIK_DIR}/${slug}` },
			note: 'MOSAIK-Baustein: Text aus XENARIO 64/96 übernommen.',
		}
	}
	if (source === '/pot/inh0.html') {
		return {
			status: 'migrated',
			target: { kind: 'seite', id: 'bibliothek/mosaik-register' },
			note: 'MOSAIK-Inhaltsverzeichnis als Seite im Bibliothek-Bereich.',
		}
	}
	if (source === '/pot/lit0.html') {
		return {
			status: 'migrated',
			target: { kind: 'seite', id: 'bibliothek/mosaik-literatur' },
			note: 'MOSAIK-Literaturverzeichnis als Seite im Bibliothek-Bereich.',
		}
	}

	return undefined
}

const STECKBRIEF_UNCLEAR =
	'Eine MDX-Datei trägt die Steckbriefe aller Viertel und des Zentrums; ihre Aufteilung auf die einzelnen Ziele darf den Text nicht verändern.'
const DOSSIER_UNCLEAR =
	'Ein Dossier listet Einträge ohne eigenen Textkörper; die Volltexte der Quellseiten dürfen weder zusammengeführt noch gekürzt werden.'
// Two of the four Zeitungsartikel (issue #233) whose source file carries a
// real, unique `<Illu slug="…">` Inhaltsbild of its own (not a Viertel/
// Zentrum/Rundgang nav icon) reuse a registry slug already migrated for a
// Rundgang-Station — `illustration-aufbruch-zum-kontinent-der-loesungen`
// and `illustration-ateliers-fuer-innovatoren`, both copied again here under
// each new document's own name, same precedent as the double copy of
// `illustration-xenia-im-netzwerk-der-wissensstaedte` in #177. `zeitun18`'s
// two images and `zeitun21`'s one use their own registry slugs that aren't
// migrated anywhere else in this repo; neither the old illustration registry
// nor its binary assets are mounted in this sandbox for those, so their tag
// and import line are dropped rather than guessed at.
const ZEITUNGEN_ILLU_DROPPED = new Set(['zeitun18', 'zeitun21'])
// The 26 Medienspiegel pages issue #233 actually wrote, named after their old
// URL's own basename: meilen0, zeitun0 (the Medienspiegel's own overview
// sections), zeitun01-25 (zeitun07a instead of zeitun07, zeitun14/16/17 never
// existed as their own pages), radio0, web0.
const MEDIENSPIEGEL_WRITTEN = new Set([
	'meilen0',
	'zeitun0',
	'zeitun01',
	'zeitun02',
	'zeitun03',
	'zeitun04',
	'zeitun05',
	'zeitun06',
	'zeitun07a',
	'zeitun08',
	'zeitun09',
	'zeitun10',
	'zeitun11',
	'zeitun12',
	'zeitun13',
	'zeitun15',
	'zeitun18',
	'zeitun19',
	'zeitun20',
	'zeitun21',
	'zeitun22',
	'zeitun23',
	'zeitun24',
	'zeitun25',
	'radio0',
	'web0',
])
const ZEITUNGEN_ILLU_UNCLEAR =
	'Die Quelle bindet ein eigenes `<Illu>`-Inhaltsbild ein; weder die alte Illustrations-Registry noch ihre Bilddateien liegen in dieser Sandbox vor (anders als der Text, #241), darum nicht übernommen.'

function deferred(kind: ContentKind, id: string, note: string): Decision {
	return {
		status: 'deferred',
		target: { kind, id },
		note: `Zielvorschlag: ${kind} ${id}. ${note}`,
		...(kind === 'dossier' ? { unclear: DOSSIER_UNCLEAR } : {}),
	}
}

// A source file that feeds several different targets (chapter 2, the tours, the
// Viertel Steckbriefe) can't be imported as one document per target without
// splitting it, which the Verbatim rule forbids unless the editor decides how.
function flagSharedFiles(rows: Row[]): Row[] {
	const targetsByFile = new Map<string, Set<string>>()
	for (const row of rows) {
		if (row.status !== 'migrated' || row.sourceFile === null || row.target === null) continue
		const targets = targetsByFile.get(row.sourceFile) ?? new Set()
		targets.add(row.target.id)
		targetsByFile.set(row.sourceFile, targets)
	}

	return rows.map((row) => {
		const shared = row.sourceFile === null ? undefined : targetsByFile.get(row.sourceFile)
		if (row.unclear !== null || shared === undefined || shared.size < 2) return row
		return {
			...row,
			unclear: `${row.sourceFile} fasst ${shared.size} Ziel-Dokumente in einer Datei zusammen; die Aufteilung darf den Text nicht verändern.`,
		}
	})
}

// Rundgänge and Kapitel that have Stationen or Abschnitte but no source page of
// their own: their intro text has no origin in the inventory.
export function parentsWithoutSource(rows: readonly Row[]): string[] {
	const present = new Set(rows.flatMap((row) => (row.target === null ? [] : [row.target.id])))
	const parents = new Set<string>()
	for (const row of rows) {
		if (row.target?.kind === 'station' || row.target?.kind === 'abschnitt') {
			parents.add(row.target.id.replace(/\/[^/]+$/, ''))
		}
	}
	return [...parents].filter((id) => !present.has(id)).sort()
}

// The target kind must be what the real location rules derive from the target
// ID, so a table row can never promise a document the content loader would read
// as another type.
export function kindMismatches(rows: readonly Row[]): string[] {
	const problems: string[] = []
	for (const row of rows) {
		if (row.target === null) continue
		const derived = kindOfPath(`${row.target.id}/index.mdx`)
		if (derived !== row.target.kind) {
			problems.push(
				`${row.source}: ${row.target.id} ist ${derived}, die Tabelle sagt ${row.target.kind}`,
			)
		}
	}
	return problems
}

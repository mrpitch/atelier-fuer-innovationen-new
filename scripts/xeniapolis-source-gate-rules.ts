// Pure rules for the Xeniapolis source-text gate (issue #229, epic #228): one
// mapping row and the raw body text of its source page and its migrated
// target go in, a per-page sentence coverage comes out. No file system
// access — xeniapolis-gate.mts reads the source folder and the content tree and
// feeds this module their body text.
import type { MappingTable, Row as MappingRow, Target } from './import-xeniapolis-mapping'
import { rowsWithWrittenTarget } from './xeniapolis-gate-rules'

export type { MappingRow, MappingTable, Target }

// A markdown link, `[text](url)`, the transcribed old repo's own shape for
// every `<a>` the source HTML carried — both a nav/menu link and an inline
// link inside a real sentence use it, so nav-line detection below tells them
// apart by what's left on the line once the links are gone, not by the
// syntax itself.
const LINK_PATTERN = /\[((?:[^[\]]|\[[^\]]*\])*)\]\([^)]*\)/g
const HAS_LINK_PATTERN = /\[(?:[^[\]]|\[[^\]]*\])*\]\([^)]*\)/

// Nav/menu chrome words the old repo's own "Zurück"/"Weiter"/"Nächste" link
// rows spell out as plain text, not markdown links (xeniapolis-written-
// pages.md's "Zurück:"/"Weiter:" nav-link line convention) — the issue's own
// "Zurück / Nächste" example. A line of nothing else, link or plain text, is
// chrome, never a sentence from the original material.
const NAV_WORDS = new Set([
	'zurück',
	'weiter',
	'nächste',
	'nächster',
	'vor',
	'vorherige',
	'vorheriger',
	'übersicht',
	'start',
	'startseite',
	'menü',
	'inhalt',
])

// `- `, `* ` or a section number like `1.4. ` ahead of a list entry.
const LIST_PREFIX_PATTERN = /^(?:[-*+]\s+)?(?:\d+(?:\.\d+)*\.\s+)?/

const SEPARATOR_PATTERN = /[\s/·|\-:–—]+/g

// A line that is nothing but navigation chrome once its markdown links (any
// link text) or its plain nav words are taken out — the issue's own two
// examples: a "Zurück / Nächste" pager line and a Menü link list. A line
// that mixes chrome with real prose (an inline link inside a sentence, or a
// sentence that happens to start with "Zurück") keeps its prose outside the
// links or outside the nav-word vocabulary, so it is never mistaken for pure
// chrome.
export function isNavigationLine(line: string): boolean {
	// A list marker and a section number ("- 1.4. ") belong to a link list's
	// own layout, not to the entry's text.
	const trimmed = line.trim().replace(LIST_PREFIX_PATTERN, '')
	if (trimmed === '') return false

	if (HAS_LINK_PATTERN.test(trimmed)) {
		const outsideLinks = trimmed.replace(LINK_PATTERN, '').replace(SEPARATOR_PATTERN, '')
		return outsideLinks === ''
	}

	const tokens = trimmed
		.split(SEPARATOR_PATTERN)
		.map((token) => token.toLowerCase().replace(/:$/, ''))
		.filter((token) => token !== '')
	return tokens.length > 0 && tokens.every((token) => NAV_WORDS.has(token))
}

const HEADING_PATTERN = /^#{1,6}\s/

// A markdown blockquote marker (`> `): a pull quote the target sets apart is
// still the same sentence as the source's plain line.
const BLOCKQUOTE_PATTERN = /^(?:>\s*)+/

// A transcription directive (`<include>path#anchor</include>`): the old repo's
// own splice of another file's section, not text the reader reads.
const INCLUDE_PATTERN = /^<include>.*<\/include>$/

const HEADING_MARKER = /^#{1,6}\s+/

// An MDX import declaration (`import { Tour } from '@/components/tour'`):
// code the transcribed source carries so its own `<Tour>`/`<Illu>` tags
// render, never prose a reader sees. Left in, it glues onto the next real
// line (neither ends in `.!?`) and the combined run-on never matches the
// migrated target, which drops the component import along with the tag.
const IMPORT_PATTERN = /^import\s.+from\s+['"][^'"]+['"];?$/

// A body's own prose, one line per paragraph break, navigation lines,
// headings and import declarations left out — a heading is a title, not a
// sentence the reader reads as prose, and joining its text into the next
// line would merge two unrelated sentences into one. The only shape
// splitSentences needs, since a sentence never spans any of the three
// excluded kinds of line.
function proseLines(body: string, keepHeadings = false): string[] {
	return body
		.split('\n')
		.map((line) => line.trim())
		.filter(
			(line) =>
				line !== '' &&
				!isNavigationLine(line) &&
				(keepHeadings || !HEADING_PATTERN.test(line)) &&
				!IMPORT_PATTERN.test(line) &&
				!INCLUDE_PATTERN.test(line),
		)
		.map((line) => line.replace(BLOCKQUOTE_PATTERN, '').replace(HEADING_MARKER, ''))
}

// An image dropped, a link reduced to its text. A link's own text may hold one
// level of nested `[…]` (a `[sic]`), which the link pattern allows.
export function stripImagesAndLinks(text: string): string {
	return text
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
		.replace(/\[((?:[^[\]]|\[[^\]]*\])*)\]\([^)]*\)/g, '$1')
}

// Markdown decoration a sentence carries that its plain-text reading
// shouldn't: an image (no text of its own), a link (keep its text, drop the
// target), a JSX/HTML tag (`<Illu slug="…">`, `<ViertelTeaser id="…">`), a
// JSX/MDX comment (`{/* editorial */}`, invisible once rendered), and
// emphasis/code markers. What's left is the sentence a reader actually reads.
// A link's own text may itself hold a bracketed `[sic]` (issue #236, the
// Mosaik-Register's own internal links) — the link pattern allows one level
// of nested `[…]` inside the label so that still counts as the link's text,
// not a second, unterminated link.
function stripMarkdown(text: string): string {
	return stripImagesAndLinks(text)
		.replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
		.replace(/<[^>]+>/g, '')
		.replace(/[*_`]+/g, '')
}

// Normalizes text for comparison: markdown decoration stripped, Unicode
// normalized, whitespace (including the line breaks splitSentences has
// already turned into word boundaries) collapsed to single spaces.
export function normalizeText(text: string): string {
	return stripMarkdown(text).normalize('NFC').replace(/\s+/g, ' ').trim()
}

// A naive but deterministic sentence boundary: a run of text ending in
// `.`/`!`/`?`, or the text up to the end when it carries no terminal
// punctuation. Good enough for the report this gate writes ("vorerst nur
// als Bericht", issue #229) — a missed abbreviation splits one source
// sentence into two that both still have to appear in the target, which
// only makes the check stricter, never silently lenient.
// A closing quote right after the terminal punctuation belongs to the sentence
// it ends, so a quoted passage doesn't glue its last words onto the next line.
const SENTENCE_PATTERN = /[^.!?]+[.!?]+["“”»«')]*(?=\s|\u0001|$)|[^.!?]+$/g

// Marks where one source line ended and the next began inside a sentence:
// a run-on that glues several unpunctuated lines (a Steckbrief's labelled
// fields) keeps its line joints for the line-wise check in `carries`.
const LINE_JOINT = '\u0001'

interface SentenceUnit {
	// The normalized sentence, line joints turned into spaces.
	readonly text: string
	// The sentence's own source lines, label and terminal punctuation left on.
	readonly lines: readonly string[]
}

function sentenceUnits(body: string): SentenceUnit[] {
	const prose = normalizeText(proseLines(body).join(LINE_JOINT))
	if (prose === '') return []
	return [...(prose.match(SENTENCE_PATTERN) ?? [])]
		.map((sentence) => sentence.trim())
		.filter((sentence) => sentence.replaceAll(LINE_JOINT, '') !== '')
		.map((sentence) => ({
			text: sentence.replaceAll(LINE_JOINT, ' ').replace(/\s+/g, ' ').trim(),
			lines: sentence
				.split(LINE_JOINT)
				.map((line) => line.trim())
				.filter((line) => line !== ''),
		}))
}

// Every sentence a body's prose carries, normalized and with navigation
// lines already excluded — the unit both pageCoverage below and the
// completion report's own missing-alt-text style findings work in.
export function splitSentences(body: string): string[] {
	return sentenceUnits(body).map((unit) => unit.text)
}

// Every string a frontmatter holds, in document order: a Viertel's steckbrief
// or a page's leitsatz carries source text the body doesn't.
function frontmatterStrings(value: unknown): string[] {
	if (typeof value === 'string') return [value]
	if (Array.isArray(value)) return value.flatMap(frontmatterStrings)
	if (typeof value === 'object' && value !== null)
		return Object.values(value).flatMap(frontmatterStrings)
	return []
}

// The text a migrated page carries: its body plus the strings of its
// frontmatter (issue #245) — a source sentence counts as on the page when it
// sits in a frontmatter field such as `steckbrief` too.
export function pageText(frontmatter: unknown, body: string): string {
	return [body, ...frontmatterStrings(frontmatter)].join('\n\n')
}

// A source line's own label ("Prozeßansatz: …"), which a migrated field keeps
// as its key and not in its value.
const LABEL_PATTERN = /^[^.!?:]{3,40}:(?:\s+|$)/

// The Steckbrief's own field labels, which the source sometimes writes without
// the colon: a label alone on its line carries no text of its own.
const BARE_LABEL_PATTERN =
	/^(?:Prozeßansatz|Konzeptionelle Hinweise|Prozeßdokumente?|Prozeßdokumement|Konzept|Perspektive|Ansatz)$/

function withoutLabel(line: string): string {
	const unlabeled = plain(line)
		.replace(LIST_PREFIX_PATTERN, '')
		.replace(TERMINAL_PUNCTUATION, '')
		.replace(LABEL_PATTERN, '')
		.trim()
	return BARE_LABEL_PATTERN.test(unlabeled) ? '' : unlabeled
}

// What the gate leaves out when it asks whether a page still carries a source
// line: an editorial `[sic]` mark, a footnote numeral like "(13)" and quotation
// marks. A page that quotes the same sentence once with and once without them
// still carries the sentence.
function plain(text: string): string {
	return (
		text
			.replace(/\s*\[sic\]/g, '')
			.replace(/\s*\(\d{1,3}\)/g, '')
			// Quotation marks, including the C1 control characters a mis-decoded
			// Windows-1252 quote leaves in a source copy ("\x84Wort\x93").
			.replace(/["„“”»«\u0080-\u009f]/g, '')
			.replace(/\s+/g, ' ')
			.trim()
	)
}

// The pieces of a sentence the check holds the page to: its source lines, each
// without its label and split at an em dash, where a list entry ("Titel — in:
// Quelle") becomes two fields of the migrated entry.
function unitFragments(unit: SentenceUnit): string[] {
	return unit.lines
		.map(withoutLabel)
		.flatMap((line) => line.split(/(?:^|\s+)—\s+/))
		.map((fragment) => fragment.trim())
		.filter((fragment) => fragment !== '')
}

// Whether a page's text carries a source sentence: as a sentence of its own,
// or line by line: every source line of the sentence, without its leading
// label, stands on the page, as running text inside a longer line or field
// (the Steckbrief fields a Viertel page splits a source run-on into).
function carries(text: TextIndex, unit: SentenceUnit): boolean {
	if (text.sentences.has(plain(unit.text))) return true
	// Nothing but punctuation or an editorial mark ("...", "[sic]"): no text to carry.
	if (!/[\p{L}\p{N}]/u.test(plain(unit.text))) return true
	const lines = unit.lines.map(withoutLabel).filter((line) => line !== '')
	// Case-blind: a field's first letter may be capitalized where the source's line ran on.
	return lines.every((line) => text.flat.includes(line.toLowerCase()))
}

interface TextIndex {
	readonly sentences: ReadonlySet<string>
	readonly flat: string
}

function textIndex(text: string): TextIndex {
	return {
		sentences: new Set(splitSentences(text).map(plain)),
		// A heading is a line of the page too: it can carry a source line's label.
		flat: plain(normalizeText(proseLines(text, true).join(' '))).toLowerCase(),
	}
}

export interface PageCoverage {
	// Every sentence the source page carries, navigation lines excluded.
	readonly totalSentences: number
	// A source sentence the target's own sentences don't carry, in source order.
	readonly missingSentences: readonly string[]
	// The share of the source's own sentences the target carries, 0-100. A
	// source with no sentences at all (an empty or all-navigation page) counts
	// as full coverage: there is nothing left to miss.
	readonly coveragePercent: number
}

function coverageOf(sourceBody: string, targetBody: string) {
	const sourceUnits = sentenceUnits(sourceBody)
	const target = textIndex(targetBody)
	const missing = sourceUnits.filter((unit) => !carries(target, unit))
	const totalSentences = sourceUnits.length
	const coveragePercent =
		totalSentences === 0
			? 100
			: Math.round(((totalSentences - missing.length) / totalSentences) * 1000) / 10
	return { missing, totalSentences, coveragePercent }
}

export function pageCoverage(sourceBody: string, targetBody: string): PageCoverage {
	const { missing, totalSentences, coveragePercent } = coverageOf(sourceBody, targetBody)
	return { totalSentences, missingSentences: missing.map((unit) => unit.text), coveragePercent }
}

// Every row this gate can compare: one with both a source file (so there is
// something to read from the source folder) and a target already written into
// the content tree. `writtenIds` is the same set xeniapolis-gate.mts's own
// deferredOrExcludedWritten check uses, so a Dossier or Mosaik-Baustein row
// is compared exactly when its own pre-existing scaffolding already exists
// — the issue's own "Dossier und MOSAIK werden einbezogen", unlike the
// completion gate, which no longer exempts any kind (#239). A row whose target isn't written yet
// has nothing to compare against and is left out, not reported as missing.
export function rowsToCompare(
	table: MappingTable,
	writtenIds: ReadonlySet<string>,
): readonly MappingRow[] {
	return rowsWithWrittenTarget(
		table.rows.filter((row) => row.sourceFile !== null),
		writtenIds,
	)
}

export interface SourceFinding {
	readonly source: string
	readonly sourceFile: string
	readonly target: Target
	// The row's own `unclear` note, reused as this page's exception
	// justification (issue #229's "Ausnahmeliste je Seite mit Begründung") —
	// the mapping table already records, per row, why a 1:1 sentence match
	// can't hold (a shared source file split across several targets, a
	// Dossier that lists entries without their own body, MOSAIK's own
	// pre-existing placeholder scaffolding). A row with no `unclear` note has
	// no standing exception, so a missing sentence there is a real finding.
	readonly exception: string | null
	readonly totalSentences: number
	readonly missingSentences: readonly string[]
	// Missing sentences the exception covers (issue #245): the row's note
	// quotes them, or a sibling target of the same source file carries them.
	readonly excusedSentences: readonly string[]
	// Missing sentences no exception covers. A finding with any is a Treffer.
	readonly unexcusedSentences: readonly string[]
	readonly coveragePercent: number
}

const TERMINAL_PUNCTUATION = /[.!?]+$/

// Whether the note names this sentence: its normalized text, without the
// closing punctuation a quote may leave off, appears in the normalized note.
function noteQuotes(note: string, sentence: string): boolean {
	const quoted = sentence.replace(TERMINAL_PUNCTUATION, '').trim()
	return quoted !== '' && normalizeText(note).includes(quoted)
}

// Whether every source line of a missing sentence is either quoted by the
// note or on the pages together (the target and its siblings): a sentence that
// glues a quoted navigation line to a line the page does carry.
function linesExcused(note: string, together: TextIndex, unit: SentenceUnit): boolean {
	const noteFlat = plain(normalizeText(note)).toLowerCase()
	const lines = unitFragments(unit)
	return lines.every((line) => {
		const key = line.toLowerCase()
		return together.flat.includes(key) || noteFlat.includes(key)
	})
}

// A row's own finding, or undefined once its target carries every one of
// the source's sentences (full coverage, nothing to report) — the same
// "undefined when nothing to say" shape findPageFindings already uses.
//
// An `unclear` note excuses only the sentences it names (issue #245), never
// the whole page: a missing sentence is excused when the note quotes it, or
// when one of `siblingBodies` (the other targets of the same source file,
// which the page was split into) carries it. Every other missing sentence
// stays unexcused and the finding is a Treffer.
export function findSourceFinding(
	row: MappingRow,
	sourceBody: string,
	targetBody: string,
	siblingBodies: readonly string[] = [],
): SourceFinding | undefined {
	if (row.target === null || row.sourceFile === null) return undefined
	const coverage = coverageOf(sourceBody, targetBody)
	if (coverage.missing.length === 0) return undefined
	const note = row.unclear
	// The siblings and the target together: a source run-on whose lines the
	// Steckbrief fields spread over several pages is carried by them as a whole.
	const together = textIndex([targetBody, ...siblingBodies].join('\n\n'))
	const isExcused = (unit: SentenceUnit) =>
		note !== null && (noteQuotes(note, unit.text) || linesExcused(note, together, unit))
	return {
		source: row.source,
		sourceFile: row.sourceFile,
		target: row.target,
		exception: note,
		totalSentences: coverage.totalSentences,
		missingSentences: coverage.missing.map((unit) => unit.text),
		excusedSentences: coverage.missing.filter(isExcused).map((unit) => unit.text),
		unexcusedSentences: coverage.missing
			.filter((unit) => !isExcused(unit))
			.map((unit) => unit.text),
		coveragePercent: coverage.coveragePercent,
	}
}

// The live text a source file may carry beside it (issue #243): where the copy
// of a Themenstartseite is a shortened or rewritten overview, the verbatim text
// of the live page sits next to it as `<name>.live.txt`. The companion needs no
// mapping row of its own — the row that names `<name>.mdx` covers it — and the
// gate reads both together. A file that is not `.mdx` has no companion.
export function liveCompanion(sourceFile: string): string | null {
	return sourceFile.endsWith('.mdx') ? sourceFile.replace(/\.mdx$/, '.live.txt') : null
}

// A source page's text for the comparison: its copy, plus the verbatim live
// text beside it when there is one (issue #243).
export function sourceText(copyBody: string, liveBody: string): string {
	return liveBody === '' ? copyBody : `${copyBody}\n\n${liveBody}`
}

// The two directions of the source folder's integrity (issue #241): every
// `sourceFile` a row names exists, and every file in the folder is named by a
// row. A file may be named by several rows: one transcribed page can stand for
// several source pages (the Medienspiegel). `exists` answers whether a
// `sourceFile` is there; `folderFiles` is every file under the source folder,
// as paths relative to the source root, in the same form as `sourceFile`. A
// row with no `sourceFile` has nothing to check here. A `.live.txt` companion
// (see liveCompanion) counts as named when its `.mdx` file is.
export function sourceFileProblems(
	table: MappingTable,
	exists: (sourceFile: string) => boolean,
	folderFiles: ReadonlySet<string>,
): readonly string[] {
	const named = new Set<string>()
	const problems: string[] = []
	for (const row of table.rows) {
		if (row.sourceFile === null) continue
		named.add(row.sourceFile)
		if (!exists(row.sourceFile)) {
			problems.push(`${row.source}: source file ${row.sourceFile} is missing`)
		}
	}
	const companions = new Set([...named].map(liveCompanion).filter((file) => file !== null))
	for (const file of [...folderFiles].sort()) {
		if (!named.has(file) && !companions.has(file))
			problems.push(`${file}: source file has no mapping row`)
	}
	return problems
}

// A row with no source text must say why (issue #241).
export function rowsWithoutNote(table: MappingTable): readonly MappingRow[] {
	return table.rows.filter((row) => row.sourceFile === null && row.note.trim() === '')
}

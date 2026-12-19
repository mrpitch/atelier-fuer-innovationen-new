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
const LINK_PATTERN = /\[([^\]]*)\]\([^)]*\)/g
const HAS_LINK_PATTERN = /\[[^\]]*\]\([^)]*\)/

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

const SEPARATOR_PATTERN = /[\s/·|\-:–—]+/g

// A line that is nothing but navigation chrome once its markdown links (any
// link text) or its plain nav words are taken out — the issue's own two
// examples: a "Zurück / Nächste" pager line and a Menü link list. A line
// that mixes chrome with real prose (an inline link inside a sentence, or a
// sentence that happens to start with "Zurück") keeps its prose outside the
// links or outside the nav-word vocabulary, so it is never mistaken for pure
// chrome.
export function isNavigationLine(line: string): boolean {
	const trimmed = line.trim()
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
function proseLines(body: string): string[] {
	return body
		.split('\n')
		.map((line) => line.trim())
		.filter(
			(line) =>
				line !== '' &&
				!isNavigationLine(line) &&
				!HEADING_PATTERN.test(line) &&
				!IMPORT_PATTERN.test(line),
		)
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
const SENTENCE_PATTERN = /[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g

// Every sentence a body's prose carries, normalized and with navigation
// lines already excluded — the unit both pageCoverage below and the
// completion report's own missing-alt-text style findings work in.
export function splitSentences(body: string): string[] {
	const prose = normalizeText(proseLines(body).join(' '))
	if (prose === '') return []
	return [...(prose.match(SENTENCE_PATTERN) ?? [])]
		.map((sentence) => sentence.trim())
		.filter((sentence) => sentence !== '')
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

export function pageCoverage(sourceBody: string, targetBody: string): PageCoverage {
	const sourceSentences = splitSentences(sourceBody)
	const targetSentences = new Set(splitSentences(targetBody))
	const missingSentences = sourceSentences.filter((sentence) => !targetSentences.has(sentence))
	const totalSentences = sourceSentences.length
	const coveragePercent =
		totalSentences === 0
			? 100
			: Math.round(((totalSentences - missingSentences.length) / totalSentences) * 1000) / 10
	return { totalSentences, missingSentences, coveragePercent }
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
	readonly coveragePercent: number
}

// A row's own finding, or undefined once its target carries every one of
// the source's sentences (full coverage, nothing to report) — the same
// "undefined when nothing to say" shape findPageFindings already uses.
export function findSourceFinding(
	row: MappingRow,
	sourceBody: string,
	targetBody: string,
): SourceFinding | undefined {
	if (row.target === null || row.sourceFile === null) return undefined
	const coverage = pageCoverage(sourceBody, targetBody)
	if (coverage.missingSentences.length === 0) return undefined
	return {
		source: row.source,
		sourceFile: row.sourceFile,
		target: row.target,
		exception: row.unclear,
		totalSentences: coverage.totalSentences,
		missingSentences: coverage.missingSentences,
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

// The Xeniapolis import's completion gate (issue #179, epic #170): checks the
// approved mapping table and the finished content tree, then writes a report
// of every page that still holds placeholder content. The same run also
// carries the source-text gate (issue #229, epic #228): a sentence-level
// comparison of each source page against its migrated target. The source
// pages live in this repo under docs/reference/xeniapolis-source/ (issue
// #241), so the gate runs without an external path.
//
//   pnpm xeniapolis:check [content-dir] [mapping-file] [report-file] [source-root] [source-report-file]
//
// Exits non-zero when a row of the mapping table stays `unmapped` or
// `deferred`, a `deferred`/`excluded` row's target was written where #170's
// own sub-issues could have written it, a `migrated` row's target still
// holds Platzhalter prose in its body, the source-text gate finds a source
// sentence missing from its target with no standing `unclear` exception, a
// row's `sourceFile` is missing, a file in the source folder has no row, or
// a row without a `sourceFile` has no `note` (issue #239: Dossier and Mosaik
// included, no longer exempt). The completion report stays informational for
// everything else: a missing frontmatter field or alt text doesn't fail the
// run. `source-root` is the directory the mapping's `sourceFile` paths are
// relative to and defaults to the repo root.
import fs from 'node:fs'
import { register } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

register('./ts-extension-loader.mjs', import.meta.url)

const scriptsDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(scriptsDir, '..')

const contentDir = path.resolve(process.argv[2] ?? path.join(repoRoot, 'src/content'))
const mappingFile = path.resolve(
	process.argv[3] ?? path.join(repoRoot, 'docs/reference/xeniapolis-import-mapping.json'),
)
const reportFile = path.resolve(
	process.argv[4] ?? path.join(repoRoot, 'docs/reference/xeniapolis-completion-report.md'),
)
const sourceRoot = path.resolve(process.argv[5] ?? repoRoot)
const sourceReportFile = path.resolve(
	process.argv[6] ?? path.join(repoRoot, 'docs/reference/xeniapolis-source-gate-report.md'),
)

const INVENTORY_NAME = 'xeniapolis-source-map.json'

const { deriveId, kindOfPath, splitDocument } = await import('../src/lib/content/index')
const {
	deferredOrExcludedWritten,
	deferredRows,
	findPageFindings,
	migratedPlaceholderFindings,
	unmappedRows,
} = await import('./xeniapolis-gate-rules')
const {
	findSourceFinding,
	liveCompanion,
	pageText,
	rowsToCompare,
	rowsWithoutNote,
	sourceFileProblems,
	sourceText,
} = await import('./xeniapolis-source-gate-rules')

// Every file under `dir` whose name passes `keep`, as `dir`-relative paths with
// forward slashes, sorted. An absent `dir` holds none.
function walkFiles(dir: string, keep: (name: string) => boolean = () => true): string[] {
	if (!fs.existsSync(dir)) return []
	return fs
		.readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && keep(entry.name))
		.map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
		.map((file) => file.split(path.sep).join('/'))
		.sort()
}

// Reads each page's own raw frontmatter and body with splitDocument, the
// same way docs-check.mts reads docs/*.md, rather than buildContentGraph's
// resolved documents: a resolved Viertel's own `hinweis`, a resolved
// Aufsatz's `toc`, and other derived relations embed a second document's
// fields inside the first, which would make placeholderFields' generic scan
// (xeniapolis-gate-rules.ts) misattribute one page's Platzhalter text to
// every other page that resolves to it. buildContentGraph also doesn't
// expose one flat list of every document of every kind - Abschnitte and
// Stationen only come back per parent (getAbschnitteByKapitel,
// getStationenByRundgang) - while this gate wants every page, parent or
// not, from one walk.
const documentFiles = walkFiles(contentDir, (name) => name === 'index.mdx')
const writtenIds = new Set(documentFiles.map(deriveId))

const table = JSON.parse(fs.readFileSync(mappingFile, 'utf8'))

const unmapped = unmappedRows(table)
const leaked = deferredOrExcludedWritten(table, writtenIds)

// Read once, shared by the completion gate's own findings below and the
// source-text gate further down — both want every page's id and body, the
// completion gate also its frontmatter and kind.
const pages = documentFiles.map((relativePath) => {
	const id = deriveId(relativePath)
	const raw = fs.readFileSync(path.join(contentDir, relativePath), 'utf8')
	const { frontmatter, body } = splitDocument(relativePath, raw)
	return { id, kind: kindOfPath(relativePath), frontmatter, body }
})
// The text each page carries for the source-text gate: body plus the strings of its frontmatter (issue #245).
const bodyById = new Map(pages.map((page) => [page.id, pageText(page.frontmatter, page.body)]))

const findings = pages
	.map((page) => findPageFindings(page.id, page.kind, page.frontmatter, page.body))
	.filter((finding) => finding !== undefined)

// The generated reports' own review dates: bump one when its generator's text is reviewed, so a rerun stays byte-identical.
const LAST_REVIEWED = '2026-12-04'
const SOURCE_LAST_REVIEWED = '2026-12-19'

const code = (text: string) => `\`${text}\``

// The frontmatter block every generated Xeniapolis report shares, title and
// description its own.
const reportFrontmatter = (title: string, description: string, lastReviewed: string) => [
	'---',
	'type: reference',
	`title: ${title}`,
	`description: ${description}`,
	'tags: [xeniapolis, import, migration, draft]',
	'status: draft',
	`last_reviewed: ${lastReviewed}`,
	'---',
	'',
]

const report = [
	...reportFrontmatter(
		'Xeniapolis completion report',
		'Abschluss-Gate of the Xeniapolis import (#179) - every page that leaves a required field empty or absent, still holds its scaffolded Platzhalter value in a field or body, or has an image with no alt text or a Platzhalter alt text.',
		LAST_REVIEWED,
	),
	'# Xeniapolis completion report',
	'',
	`Generated by ${code('pnpm xeniapolis:check')} from ${code(path.relative(repoRoot, mappingFile))} and every ${code('index.mdx')} under ${code(path.relative(repoRoot, contentDir))}. A page is listed here once it leaves a required frontmatter field empty or absent, still holds its scaffolded ${code('Platzhalter')} value in a frontmatter field or its body, or has an image whose alt text is empty or a ${code('Platzhalter')}. A missing alt text stays empty (epic #170) and is listed apart from a Platzhalter alt text.`,
	'',
	'## Pages with missing content',
	'',
	...(findings.length === 0
		? ['None.']
		: findings.flatMap((finding) => [
				`- ${code(finding.id === '' ? '/' : finding.id)} (${finding.kind}${finding.draft ? ', draft' : ''})`,
				...finding.missingFields.map((field) => `  - missing field: ${code(field)}`),
				...finding.placeholderFields.map((field) => `  - Platzhalter field: ${code(field)}`),
				...finding.missingAltTexts.map((src) => `  - missing alt text: ${code(src)}`),
				...finding.placeholderAltTexts.map((src) => `  - Platzhalter alt text: ${code(src)}`),
			])),
	'',
].join('\n')

fs.mkdirSync(path.dirname(reportFile), { recursive: true })
fs.writeFileSync(reportFile, report)

// The source-text gate (issue #229, epic #228) compares the transcribed MDX
// under docs/reference/xeniapolis-source/ with the content tree (issue #241).
const SOURCE_DIR = 'docs/reference/xeniapolis-source'
const sourceFolder = path.join(sourceRoot, SOURCE_DIR)
// `walkFiles` paths are relative to the source folder; the rows' `sourceFile`
// paths are relative to the source root.
const sourceFilesOnDisk = new Set(
	walkFiles(sourceFolder, (name) => name !== INVENTORY_NAME).map((file) =>
		path.posix.join(SOURCE_DIR, file),
	),
)

const comparedRows = rowsToCompare(table, writtenIds)

// A row's siblings: the other rows that split the same source file across
// their own targets, plus the rows whose source page the row's own note names
// (issue #245). A sentence a sibling's target carries is not missing, it sits
// on the sibling's page: the note says where.
const siblingBodies = (row: (typeof comparedRows)[number]) =>
	table.rows
		.filter(
			(other: (typeof table.rows)[number]) =>
				other !== row &&
				other.target !== null &&
				writtenIds.has(other.target.id) &&
				((row.sourceFile !== null && other.sourceFile === row.sourceFile) ||
					(row.unclear?.includes(other.source) ?? false)),
		)
		.map((other: (typeof table.rows)[number]) => bodyById.get(other.target?.id ?? '') ?? '')

const sourceFindings = comparedRows
	.map((row) => {
		if (row.sourceFile === null || row.target === null) return undefined
		const sourcePath = path.join(sourceRoot, row.sourceFile)
		if (!fs.existsSync(sourcePath)) return undefined
		const { body: copyBody } = splitDocument(row.sourceFile, fs.readFileSync(sourcePath, 'utf8'))
		// The verbatim live text beside the copy (issue #243) is part of the source.
		const companion = liveCompanion(row.sourceFile)
		const livePath = companion === null ? null : path.join(sourceRoot, companion)
		const liveBody =
			livePath !== null && fs.existsSync(livePath) ? fs.readFileSync(livePath, 'utf8') : ''
		return findSourceFinding(
			row,
			sourceText(copyBody, liveBody),
			bodyById.get(row.target.id) ?? '',
			siblingBodies(row),
		)
	})
	.filter((finding) => finding !== undefined)

// A finding is a Treffer as soon as one missing sentence has no exception
// (issue #245); a page whose every missing sentence is excused is an Ausnahme.
const sourceExceptions = sourceFindings.filter((finding) => finding.unexcusedSentences.length === 0)
const sourceHits = sourceFindings.filter((finding) => finding.unexcusedSentences.length > 0)

{
	// A Treffer lists the sentences no exception covers. An Ausnahme lists the
	// sentences its note quotes; the ones a sibling target carries are counted,
	// not listed (a split source file would repeat its whole text per page).
	const findingLines = (finding: (typeof sourceFindings)[number]) => {
		const isHit = finding.unexcusedSentences.length > 0
		const listed = isHit ? finding.unexcusedSentences : finding.excusedSentences
		const unlisted = isHit ? 0 : finding.missingSentences.length - listed.length
		return [
			`- ${code(finding.source)} → ${code(`${finding.target.kind} ${finding.target.id}`)}: ${finding.coveragePercent}% Abdeckung, ${finding.missingSentences.length} von ${finding.totalSentences} Sätzen fehlen${isHit ? `, ${finding.unexcusedSentences.length} ohne Ausnahme` : ''}${finding.exception === null ? '' : ` — Ausnahme: ${finding.exception}`}`,
			...listed.map((sentence) => `  - ${code(sentence)}`),
			...(unlisted > 0
				? [`  - ${unlisted} weitere Sätze stehen auf Geschwister-Zielen derselben Quelldatei`]
				: []),
		]
	}

	const sourceReport = [
		...reportFrontmatter(
			'Xeniapolis source-text gate report',
			'Satzweiser Abgleich jeder Xeniapolis-Quellseite mit ihrem migrierten Ziel (#229) - fehlende Sätze und Abdeckung je Seite, Navigationszeilen ausgenommen.',
			SOURCE_LAST_REVIEWED,
		),
		'# Xeniapolis source-text gate report',
		'',
		`Generated by ${code('pnpm xeniapolis:check')} from ${code(path.relative(repoRoot, mappingFile))}, every ${code('index.mdx')} under ${code(path.relative(repoRoot, contentDir))} and the transcribed MDX under ${code(path.relative(repoRoot, sourceFolder))}. Each row with a source file and an already-written target (Dossier and Mosaik-Baustein included) is compared sentence by sentence, normalized text, navigation lines excluded. A row's ${code('unclear')} note excuses only the missing sentences it quotes, plus the sentences a sibling target of the same source file carries (issue #245). A page whose every missing sentence is excused is listed under Ausnahmen with its note as justification; any other missing sentence puts the page under Treffer, listed with just those sentences. A Treffer fails the run (issues #239, #245); an Ausnahme does not.`,
		'',
		'## Treffer',
		'',
		...(sourceHits.length === 0 ? ['None.'] : sourceHits.flatMap(findingLines)),
		'',
		'## Ausnahmen',
		'',
		...(sourceExceptions.length === 0 ? ['None.'] : sourceExceptions.flatMap(findingLines)),
		'',
	].join('\n')

	fs.mkdirSync(path.dirname(sourceReportFile), { recursive: true })
	fs.writeFileSync(sourceReportFile, sourceReport)

	console.log(
		`xeniapolis:check: source-text gate: ${sourceHits.length} Treffer, ${sourceExceptions.length} Ausnahmen, report written to ${sourceReportFile}`,
	)
}

const failures = [
	...sourceFileProblems(
		table,
		(file) => fs.existsSync(path.join(sourceRoot, file)),
		sourceFilesOnDisk,
	),
	...rowsWithoutNote(table).map((row) => `${row.source}: no sourceFile and no note`),
	...unmapped.map((row) => `${row.source}: unmapped`),
	...deferredRows(table).map((row) => `${row.source}: deferred`),
	...leaked.map((row) => `${row.target?.id}: ${row.status} page is written into the content tree`),
	...migratedPlaceholderFindings(table, findings).map(
		(finding) => `${finding.id}: migrated target still holds Platzhalter text`,
	),
	...sourceHits.map(
		(finding) => `${finding.source} → ${finding.target.id}: source-text gate reports a gap`,
	),
]

if (failures.length > 0) {
	for (const failure of failures) console.error(`xeniapolis:check: ${failure}`)
	process.exit(1)
}

console.log(
	`xeniapolis:check: ${documentFiles.length} page(s), ${findings.length} with missing content, report written to ${reportFile}`,
)

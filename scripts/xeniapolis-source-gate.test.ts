import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterEach, describe, expect, it } from 'vitest'

// The source-text gate as a black box (issue #229, epic #228): an old-repo
// checkout, the approved mapping table and the finished content tree go in,
// a sentence-coverage report comes out. Carried by the same script and exit
// code as the completion gate (xeniapolis-gate.test.ts) — this file only
// covers the source-text gate's own behaviour.
const scriptsDir = path.dirname(fileURLToPath(import.meta.url))
const scriptPath = path.join(scriptsDir, 'xeniapolis-gate.mts')
const fixtures = path.join(scriptsDir, '__fixtures__/xeniapolis-source-gate')

const tmpFiles: string[] = []

function freshFile(name: string) {
	const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'xeniapolis-source-gate-')), name)
	tmpFiles.push(path.dirname(file))
	return file
}

afterEach(() => {
	for (const dir of tmpFiles.splice(0)) fs.rmSync(dir, { recursive: true, force: true })
})

function runGate(scenario: string, oldRepoDir?: string) {
	const reportFile = freshFile('report.md')
	const sourceReportFile = freshFile('source-report.md')
	const args = [
		scriptPath,
		path.join(fixtures, scenario, 'content'),
		path.join(fixtures, scenario, 'xeniapolis-import-mapping.json'),
		reportFile,
		...(oldRepoDir === undefined ? [] : [oldRepoDir]),
		...(oldRepoDir === undefined ? [] : [sourceReportFile]),
	]
	const result = spawnSync('node', args, { encoding: 'utf8' })
	return {
		result,
		sourceReport: fs.existsSync(sourceReportFile)
			? fs.readFileSync(sourceReportFile, 'utf8')
			: null,
	}
}

describe('xeniapolis:check source-text gate', () => {
	it('skips the source-text gate and stays green when no old-repo path is given', () => {
		const { result, sourceReport } = runGate('hit')

		expect(result.status, result.stderr).toBe(0)
		expect(result.stdout).toContain('skipping the source-text gate')
		expect(sourceReport).toBeNull()
	})

	it('lists a missing sentence as a Treffer when the row carries no unclear note', () => {
		const { result, sourceReport } = runGate('hit', path.join(fixtures, 'hit/old-repo'))

		expect(result.status, result.stderr).toBe(0)
		expect(sourceReport).not.toBeNull()
		expect(sourceReport).toMatch(/## Treffer\n\n- `\/q\/hit.html`/)
		expect(sourceReport).toContain('Zweiter Satz fehlt im Ziel.')
		expect(sourceReport).toMatch(/## Ausnahmen\n\nNone\./)
	})

	it('lists a missing sentence as an Ausnahme, with the row’s own unclear note, when the row carries one', () => {
		const { result, sourceReport } = runGate('exception', path.join(fixtures, 'exception/old-repo'))

		expect(result.status, result.stderr).toBe(0)
		expect(sourceReport).not.toBeNull()
		expect(sourceReport).toMatch(/## Treffer\n\nNone\./)
		expect(sourceReport).toContain('## Ausnahmen')
		expect(sourceReport).toContain('Zweiter Satz fehlt im Ziel.')
		expect(sourceReport).toContain(
			'Ausnahme: docs/xeniapolis/beispiel.mdx fasst mehrere Ziel-Dokumente in einer Datei zusammen',
		)
	})

	it('lists neither a Treffer nor an Ausnahme for full coverage, navigation lines excluded', () => {
		const { result, sourceReport } = runGate(
			'full-coverage',
			path.join(fixtures, 'full-coverage/old-repo'),
		)

		expect(result.status, result.stderr).toBe(0)
		expect(sourceReport).not.toBeNull()
		expect(sourceReport).toMatch(/## Treffer\n\nNone\./)
		expect(sourceReport).toMatch(/## Ausnahmen\n\nNone\./)
		expect(sourceReport).not.toContain('Zurück')
	})
})

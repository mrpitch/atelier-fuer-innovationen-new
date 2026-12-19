import type { Row } from '../import-xeniapolis-mapping'

// A mapping table row for the gate tests: a migrated page with no source file
// and no target, whatever the test overrides.
export const mappingRow = (overrides: Partial<Row> = {}): Row => ({
	source: '/q/beispiel.html',
	status: 'migrated',
	sourceFile: null,
	target: null,
	viertel: null,
	note: 'Seite.',
	unclear: null,
	...overrides,
})

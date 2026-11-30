import { compile } from 'tailwindcss'
import { describe, expect, it } from 'vitest'

// Compiles globals.css's `@custom-variant wiederkehr` declaration (issue
// #195) through the real Tailwind engine, to prove it lets a component show
// an Erstbesuch part (default) and a Wiederkehr part from `data-returning`
// on <html> alone. Keep this selector in sync with globals.css by hand — no
// @import is needed here, since the variant and a one-off utility are
// enough to see the generated selector, and reading globals.css from disk
// would need `fs`, which is reserved for src/lib/content/.
const wiederkehrVariant = '@custom-variant wiederkehr (&:is(html[data-returning] *));'

describe('the wiederkehr variant (globals.css)', () => {
	it('scopes a utility to an html[data-returning] ancestor', async () => {
		const result = await compile(
			`${wiederkehrVariant}\n@utility test-marker { color: red; }\n@tailwind utilities;`,
			{
				base: process.cwd(),
			},
		)

		const css = result.build(['wiederkehr:test-marker'])

		expect(css).toContain('.wiederkehr\\:test-marker:is(html[data-returning] *)')
	})
})

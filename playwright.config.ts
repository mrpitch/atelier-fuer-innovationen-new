import { defineConfig } from 'playwright/test'

// First-paint check against the static export (issue #195): `pnpm build` writes `out/`, then this
// serves it the same way the host does (`scripts/serve-out.mts` — `next start` doesn't serve an
// `output: 'export'` build) and runs the e2e/ specs against it.
export default defineConfig({
	testDir: 'e2e',
	webServer: {
		command: 'pnpm serve:out',
		url: 'http://127.0.0.1:3000',
		reuseExistingServer: !process.env.CI,
	},
	use: {
		baseURL: 'http://127.0.0.1:3000',
	},
})

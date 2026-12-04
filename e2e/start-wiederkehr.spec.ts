import type { Page } from 'playwright/test'
import { expect, test } from 'playwright/test'

import { STORAGE_KEY, VERSION } from '../src/lib/reading-state/store'

// Playwright check for the Startseite's "Willkommen zurück" block (T01
// Wiederkehr, issue #202), against the static export served by
// `pnpm serve:out` (playwright.config.ts starts it as the webServer). Run
// with `pnpm build` done first: `pnpm build && pnpm test:e2e`. The real
// content graph's own IDs, not a fixture: a static export has only the one
// content tree, the same the first-paint spec's own `stadt/annaeherung` id
// already relies on.

async function seedVisits(page: Page, visits: Readonly<Record<string, number>>): Promise<void> {
	await page.addInitScript(
		(seed: { key: string; version: number; visits: Readonly<Record<string, number>> }) => {
			localStorage.setItem(seed.key, JSON.stringify({ version: seed.version, visits: seed.visits }))
		},
		{ key: STORAGE_KEY, version: VERSION, visits },
	)
}

test('shows a Lesezeichen per started Rundgang and Themen-Weg, each opening its Station or Kapitel', async ({
	page,
}) => {
	const now = Date.now()
	await seedVisits(page, {
		'rundgaenge/besuch-im-zentrum/am-zentrum': now - 3 * 24 * 60 * 60 * 1000,
		'leitthema/einstimmung-zur-zukunftsgestaltung': now - 1 * 24 * 60 * 60 * 1000,
	})

	await page.goto('/')

	await expect(page.getByText('Willkommen zurück')).toBeVisible()
	await expect(page.getByRole('link', { name: 'Fortsetzen' })).toBeVisible()
	await expect(page.getByRole('link', { name: 'Weiterlesen' })).toBeVisible()
	// The Hero (T01 Erstbesuch) still ships beside the new block (issue #202:
	// "on top of the built T01 Erstbesuch"), not replaced by it. The Hero's h1
	// is the Start document's own `heading` (issue #153), not its `title`.
	await expect(
		page.getByRole('heading', {
			name: 'Städte des Wissens als Stätten der Begegnung.',
			exact: true,
		}),
	).toBeVisible()
})

test('is the current T01 Erstbesuch, with no "Willkommen zurück" and no layout shift, without progress', async ({
	page,
}) => {
	await page.goto('/')
	const firstHeight = await page.evaluate(() => document.body.getBoundingClientRect().height)
	await expect(page.getByText('Willkommen zurück')).not.toBeVisible()

	// A second, independent load of the same no-progress state — not a
	// before/after of seeding a Lesezeichen in between, which would carry the
	// first load's own stored visits into the second: `localStorage` persists
	// across navigations in the same browser context, the Lesezeichen's own
	// below.
	await page.goto('/')
	const secondHeight = await page.evaluate(() => document.body.getBoundingClientRect().height)
	await expect(page.getByText('Willkommen zurück')).not.toBeVisible()

	expect(secondHeight).toBe(firstHeight)
})

test('adds height for the "Willkommen zurück" block, on top of the unchanged Erstbesuch Hero', async ({
	page,
}) => {
	await page.goto('/')
	const erstbesuchHeight = await page.evaluate(() => document.body.getBoundingClientRect().height)

	await seedVisits(page, { 'leitthema/einstimmung-zur-zukunftsgestaltung': Date.now() })
	await page.goto('/')
	const wiederkehrHeight = await page.evaluate(() => document.body.getBoundingClientRect().height)

	expect(wiederkehrHeight).toBeGreaterThan(erstbesuchHeight)
})

test('stays Erstbesuch for a Viertel-only visitor: no Lesezeichen, no empty band', async ({
	page,
}) => {
	// A stored visit to a page that is neither a Rundgang Station nor a
	// Themen-Weg Kapitel (a Viertel, here): first-paint.ts leaves data-returning
	// unset, so the band is never shown, not even before hydration.
	await seedVisits(page, { 'stadt/annaeherung': Date.now() })

	await page.goto('/', { waitUntil: 'domcontentloaded' })
	await expect(page.locator('html')).not.toHaveAttribute('data-returning')
	await expect(page.getByText('Willkommen zurück')).not.toBeVisible()
})

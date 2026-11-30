import { STORAGE_KEY, VERSION } from './store'

// Runs as a blocking inline script in the root layout's <head> (issue #195):
// sets data-returning on <html> before first paint when a stored visit could
// give T01 Wiederkehr content, so CSS alone can show Erstbesuch or Wiederkehr with no client
// render and no flash. Ships as literal <script> text, not a module import,
// so it is serialised with Function.prototype.toString (next-themes does
// the same for its own no-flash script) rather than written out by hand —
// it must stay self-contained, since toString() captures only its own
// source, never this module's closure. That also means it can't call
// store.ts's isStoredState/readVisits, so it mirrors their shape check
// (version match, finite-number visit time) by hand; keep the two in sync if
// the stored shape ever changes.
//
// It can't import the content graph either, so "a visit that gives Wiederkehr
// content" is decided from the page id's shape alone: a Rundgang Station is
// `rundgaenge/<rundgang>/<station>`, a Themen-Weg Kapitel is
// `leitthema/<kapitel>` (an Abschnitt, `leitthema/<kapitel>/<abschnitt>`, a
// Viertel, `stadt/<viertel>`, and a Themen-Ort, `themen/...`, give none).
// Keep this in sync with the id scheme in src/lib/content.
function setReturningAttribute(key: string, version: number): void {
	try {
		const raw = localStorage.getItem(key)
		if (!raw) return

		const parsed: unknown = JSON.parse(raw)
		if (typeof parsed !== 'object' || parsed === null) return

		const { version: storedVersion, visits } = parsed as Record<string, unknown>
		if (storedVersion !== version) return
		if (typeof visits !== 'object' || visits === null) return

		const hasLesezeichen = Object.entries(visits).some(
			([id, time]) =>
				typeof time === 'number' &&
				Number.isFinite(time) &&
				(/^rundgaenge\/[^/]+\/[^/]+$/.test(id) || /^leitthema\/[^/]+$/.test(id)),
		)
		if (!hasLesezeichen) return

		document.documentElement.setAttribute('data-returning', '')
	} catch {
		// Storage may be blocked (e.g. private browsing); leave Erstbesuch.
	}
}

// The <script>'s literal text: setReturningAttribute's own source, called
// immediately with the reading-state module's own key and version, not a
// copy of them.
export function firstPaintScript(): string {
	return `(${setReturningAttribute.toString()})(${JSON.stringify(STORAGE_KEY)}, ${VERSION})`
}

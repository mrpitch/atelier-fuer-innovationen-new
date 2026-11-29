// The one seam into this module (issue #193, epic #188): the browser's
// `localStorage` in production, a fake in tests — both satisfy this with no
// adapter of their own. Only the two methods the module actually calls.
export interface ReadingStorage {
	getItem(key: string): string | null
	setItem(key: string, value: string): void
}

// A Kapitel or Rundgang's own status (glossary: Gelesen) is derived from its
// children, never stored: "gelesen" once every child is, "offen" while none
// is, "aktuell" in between. A Station or Viertel has no children for this —
// its own status is "gelesen" once it has been visited, "offen" otherwise.
export type ReadingStatus = 'gelesen' | 'aktuell' | 'offen'

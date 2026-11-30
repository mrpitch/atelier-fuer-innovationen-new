'use client'

import { useEffect, useState } from 'react'

// True only once this has mounted in the browser (epic #188, issue #197): a
// Client Component that wants to read reading-state's stored visits needs
// this first — `window.localStorage` isn't there during the server render,
// and reading it anyway would make the client's first render disagree with
// the server's, the hydration mismatch React warns about. The server-
// rendered markup stays the Erstbesuch state (this reads `false`); the real
// stored state follows only once this flips, in its own effect.
export function useHydrated(): boolean {
	const [hydrated, setHydrated] = useState(false)
	// The one extra, client-only render this causes is the point: it flips
	// Erstbesuch to whatever `localStorage` actually holds, once mounted.
	// eslint-disable-next-line react-hooks/set-state-in-effect
	useEffect(() => setHydrated(true), [])
	return hydrated
}

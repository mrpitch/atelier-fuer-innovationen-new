import { type DependencyList, useEffect, useState } from 'react'

// A value derived from window.localStorage, read once after mount and again
// on a 'storage' event (another tab recording a visit) — issue #196: a
// Rundgang nav status read after hydration, since a static export's Server
// Components run once at build time and can't know any one visitor's own
// stored visits. The read sits inside this nested `sync` callback, not as a
// direct statement in the effect body, so react-hooks/set-state-in-effect
// doesn't flag it as a derivable-during-render value.
export function useStorageSync<T>(compute: () => T, initial: T, deps: DependencyList): T {
	const [value, setValue] = useState(initial)

	useEffect(() => {
		function sync() {
			setValue(compute())
		}
		sync()
		window.addEventListener('storage', sync)
		return () => window.removeEventListener('storage', sync)
		// deps is this hook's own caller-supplied list, not statically analysable here.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, deps)

	return value
}

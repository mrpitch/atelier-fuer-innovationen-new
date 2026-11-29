// A test-only stand-in for React's `useState`/`useEffect` (no jsdom in this
// project, testing-conventions.md, so nothing ever mounts for real). Neither
// touches React's own hook dispatcher, so a component that uses only these
// two still renders correctly through `renderToStaticMarkup` once a test
// mocks the `react` module with them.
//
// `renderTwice` drives it like a browser mount: once for the render the
// server would produce, once more for the state the component's own effect
// just set — the same two renders `useHydrated` (lib/hooks/use-hydrated.ts)
// turns into "Erstbesuch", then "the real stored state".
let states: unknown[] = []
let cursor = 0

export function useState<T>(initial: T | (() => T)): [T, (value: T | ((prev: T) => T)) => void] {
	const index = cursor++
	if (!(index in states)) {
		states[index] = typeof initial === 'function' ? (initial as () => T)() : initial
	}
	function setState(value: T | ((prev: T) => T)) {
		states[index] =
			typeof value === 'function' ? (value as (prev: T) => T)(states[index] as T) : value
	}
	return [states[index] as T, setState]
}

export function useEffect(effect: () => void): void {
	effect()
}

export function renderTwice<T>(render: () => T): readonly [T, T] {
	states = []
	cursor = 0
	const firstPaint = render()
	cursor = 0
	const afterMount = render()
	return [firstPaint, afterMount]
}

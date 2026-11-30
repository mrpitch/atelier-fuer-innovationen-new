import type { ShortTitled } from '@/lib/content'

// The glossary's Short title: a document's shorter name for places where
// space is tight (Menus, breadcrumbs, previous/next), its title otherwise.
// A deliberate duplicate of @/lib/content/presentation.ts's own
// shortTitleOrTitle (see that file for why it isn't just re-exported from
// here): this one is for a component reachable from client-bundled code
// (issue #196: a Rundgang nav status read from window.localStorage), which
// can't import anything through @/lib/content's own
// `import 'server-only'`-guarded barrel — the type-only import below
// compiles away and never pulls that guard in.
export function shortTitleOrTitle(document: ShortTitled): string {
	return document.shortTitle ?? document.title
}

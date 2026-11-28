---
type: adr
title: 'ADR-0004: Hugeicons replaces Lucide'
description: Lucide 1.x ships no brand icons, so the registry needed a GitHub mark for the upcoming header link; Hugeicons' free set covers both the existing UI icons and brand marks from one package.
tags: [adr, icons, components, hugeicons]
status: accepted
date: 2026-11-28
---

# ADR-0004: Hugeicons replaces Lucide

## Context and Problem Statement

The icon registry (`src/components/ui/icons.tsx`) renders six UI icons through Lucide: arrows, a chevron, a menu glyph and a close glyph. A follow-up ticket adds a GitHub link and a light/dark/system theme toggle to the header, which need a `github` mark plus `sun`, `moon` and `computer` icons. Lucide 1.x ships no brand icons at all — no `Github`, no `Discord`, no `Figma` — only generic UI glyphs, so the registry can't add `github` from the package already in use.

## Decision

Hugeicons' free set (`@hugeicons/react` + `@hugeicons/core-free-icons`) replaces Lucide everywhere. It has a `GithubIcon` alongside the UI glyphs the registry already needs, so one package covers the full set instead of two. The `<Icon iconName>` wrapper and its registry shape are unchanged; only `icons.tsx`'s internals and the six icons' concrete sources move. Hugeicons ships several stroke-style variants per concept (e.g. `ArrowRight01Icon` is a bare chevron, `ArrowRight02Icon` is a stemmed arrow); the registry picks whichever variant matches the icon's previous Lucide look, recorded in [Icon registry](../reference/components/icon-registry.md).

## Consequences

- Good: One icon package instead of two; the registry's `github`, `sun`, `moon` and `computer` entries come from the same source as the existing six.
- Good: The public contract (`<Icon iconName>`, `className`, `size`, `strokeWidth`, `aria-*`, `data-icon`) doesn't change, so no caller is touched.
- Bad: Hugeicons' component (`HugeiconsIcon`) takes an `icon` data prop rather than being one component per icon, and its props type (`HugeiconsIconProps`) isn't Lucide's `LucideProps`; `Icon`'s own prop type changes even though call sites don't.
- Bad: Hugeicons' default stroke width (1.5) and decorative-icon handling (no default `aria-hidden`) differ from Lucide's defaults (stroke width 2, `aria-hidden="true"` unless an accessible name is present); the wrapper now sets both explicitly to keep the six existing icons looking and behaving the same.

## Considered Options

- Add a custom SVG as a one-off registry entry for `github` only, keeping Lucide for everything else. Rejected: it would leave the registry on two different icon shapes (library components plus hand-maintained SVG), and the follow-up ticket also needs `sun`, `moon` and `computer`, which Lucide does have — so the registry would still end up mixing a custom entry with a library import for no real saving.
- Add a second icon package (e.g. `simple-icons` or a dedicated brand-icon set) alongside Lucide, for `github` only. Rejected: two packages to keep in sync with the ESLint import restriction, two licenses to track, and most of a second package's icon set unused.

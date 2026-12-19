// The Kartei page-title rule: 48px, line-height 1, -0.02em tracking, on the
// foreground colour — the Bild-Hero's own h1 below xl (bild-hero.tsx adds
// its own `hyphens-auto xl:text-[88px]` on top), reused verbatim by the
// Kapitel-Hero's and the Abschnitt page's own h1 (Figma draws the same
// literal rule for both, T03 and T04), since neither grows to the
// Bild-Hero's 88px at xl.
const pageTitleHeadingClass =
	'font-heading text-[48px] leading-none tracking-[-0.02em] text-foreground'

export { pageTitleHeadingClass }

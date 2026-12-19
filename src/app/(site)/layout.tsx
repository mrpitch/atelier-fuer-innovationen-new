import { SiteShell } from '@/components/layout/site-shell'

// Every route gets the site Header and Footer here, in one place, except a
// Station page's (issue #120): its own Rundgang-Leiste takes their place, so
// the Station route (src/app/rundgaenge/[rundgang]/[position]/page.tsx) sits
// outside this route group. The catch-all (src/app/[[...slug]]/page.tsx)
// also sits outside it, for the same reason: its one `station` case (a
// localized Station URL, ADR-0001) must skip SiteShell too, and a layout
// cannot skip wrapping for a single case under it.
export default function SiteLayout({ children }: LayoutProps<'/'>) {
	return <SiteShell>{children}</SiteShell>
}

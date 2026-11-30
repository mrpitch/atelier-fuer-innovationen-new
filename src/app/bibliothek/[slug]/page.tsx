import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { AufsatzDetail } from '@/components/aufsatz/aufsatz-detail'
import { DossierDetail } from '@/components/dossier/dossier-detail'
import { SiteShell } from '@/components/layout/site-shell'
import { contentGraph, urlFromSegments, urlSegments } from '@/lib/content'
import { documentMetadata } from '@/lib/utils/document-metadata'

// Aufsatz and Dossier both resolve to `/bibliothek/{slug}` (ADR-0005), so this
// dedicated route tries every kind at that URL space instead of one
// `findDocument` kind the way every other dedicated route does — Mosaik-
// Baustein joins this once its own page exists (epic #180's later slice).
function resolveBibliothekSlug(slug: string) {
	const resolved = contentGraph().resolveUrl(urlFromSegments(['bibliothek', slug]))
	return resolved?.kind === 'aufsatz' || resolved?.kind === 'dossier' ? resolved : undefined
}

export function generateStaticParams() {
	const graph = contentGraph()
	return [...graph.aufsaetze, ...graph.dossiers].map((document) => {
		const [, slug] = urlSegments(document.url)
		return { slug }
	})
}

export async function generateMetadata({
	params,
}: PageProps<'/bibliothek/[slug]'>): Promise<Metadata> {
	const { slug } = await params
	const resolved = resolveBibliothekSlug(slug) ?? notFound()
	return documentMetadata(resolved.document, contentGraph().site.name)
}

export default async function BibliothekSlugPage({ params }: PageProps<'/bibliothek/[slug]'>) {
	const { slug } = await params
	const resolved = resolveBibliothekSlug(slug) ?? notFound()

	return (
		<SiteShell>
			<main>
				{resolved.kind === 'aufsatz' ? (
					<AufsatzDetail aufsatz={resolved.document} />
				) : (
					<DossierDetail dossier={resolved.document} />
				)}
			</main>
		</SiteShell>
	)
}

export const dynamicParams = false

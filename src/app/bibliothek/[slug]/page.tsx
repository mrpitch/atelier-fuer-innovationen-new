import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { AufsatzDetail } from '@/components/aufsatz/aufsatz-detail'
import { DossierDetail } from '@/components/dossier/dossier-detail'
import { SiteShell } from '@/components/layout/site-shell'
import { MosaikBausteinDetail } from '@/components/mosaik-baustein/mosaik-baustein-detail'
import { contentGraph, urlFromSegments, urlSegments } from '@/lib/content'
import { documentMetadata } from '@/lib/utils/document-metadata'

// Aufsatz, Dossier and Mosaik-Baustein all resolve to `/bibliothek/{slug}`
// (ADR-0005), so this dedicated route tries every kind at that URL space
// instead of one `findDocument` kind the way every other dedicated route
// does (epic #180 issue #185).
function resolveBibliothekSlug(slug: string) {
	const resolved = contentGraph().resolveUrl(urlFromSegments(['bibliothek', slug]))
	return resolved?.kind === 'aufsatz' ||
		resolved?.kind === 'dossier' ||
		resolved?.kind === 'mosaikBaustein'
		? resolved
		: undefined
}

export function generateStaticParams() {
	const graph = contentGraph()
	return [...graph.aufsaetze, ...graph.dossiers, ...graph.mosaikBausteine].map((document) => {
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
				) : resolved.kind === 'dossier' ? (
					<DossierDetail dossier={resolved.document} />
				) : (
					<MosaikBausteinDetail mosaikBaustein={resolved.document} />
				)}
			</main>
		</SiteShell>
	)
}

export const dynamicParams = false

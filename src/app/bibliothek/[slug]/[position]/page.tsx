import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { DossierEintragDetail } from '@/components/dossier-eintrag/dossier-eintrag-detail'
import { SiteShell } from '@/components/layout/site-shell'
import { contentGraph, findDocument, urlSegments } from '@/lib/content'
import { documentMetadata } from '@/lib/utils/document-metadata'

export function generateStaticParams() {
	return contentGraph().dossiers.flatMap((dossier) =>
		contentGraph()
			.getDossierEintraegeByDossier(dossier.id)
			.map((eintrag) => {
				const [, slug, position] = urlSegments(eintrag.url)
				return { slug, position }
			}),
	)
}

export async function generateMetadata({
	params,
}: PageProps<'/bibliothek/[slug]/[position]'>): Promise<Metadata> {
	const { slug, position } = await params
	return documentMetadata(
		findDocument('dossierEintrag', 'bibliothek', slug, position) ?? notFound(),
		contentGraph().site.name,
	)
}

export default async function DossierEintragPage({
	params,
}: PageProps<'/bibliothek/[slug]/[position]'>) {
	const { slug, position } = await params

	return (
		<SiteShell>
			<main>
				<DossierEintragDetail
					eintrag={findDocument('dossierEintrag', 'bibliothek', slug, position) ?? notFound()}
				/>
			</main>
		</SiteShell>
	)
}

export const dynamicParams = false

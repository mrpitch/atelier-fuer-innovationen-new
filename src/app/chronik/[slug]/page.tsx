import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { EreignisDetail } from '@/components/ereignis/ereignis-detail'
import { SiteShell } from '@/components/layout/site-shell'
import { contentGraph, findDocument, urlSegments } from '@/lib/content'
import { documentMetadata } from '@/lib/utils/document-metadata'

export function generateStaticParams() {
	return contentGraph().ereignisse.map((ereignis) => {
		const [, slug] = urlSegments(ereignis.url)
		return { slug }
	})
}

export async function generateMetadata({
	params,
}: PageProps<'/chronik/[slug]'>): Promise<Metadata> {
	const { slug } = await params
	return documentMetadata(
		findDocument('ereignis', 'chronik', slug) ?? notFound(),
		contentGraph().site.name,
	)
}

export default async function EreignisPage({ params }: PageProps<'/chronik/[slug]'>) {
	const { slug } = await params

	return (
		<SiteShell>
			<main>
				<EreignisDetail ereignis={findDocument('ereignis', 'chronik', slug) ?? notFound()} />
			</main>
		</SiteShell>
	)
}

export const dynamicParams = false

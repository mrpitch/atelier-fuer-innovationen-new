'use client'

import { useSearchParams } from 'next/navigation'
import type * as React from 'react'

import { BibliothekInhalt } from './bibliothek-inhalt'
import { parseBibliothekTyp } from './bibliothek-typ'

type BibliothekInhaltOwnProps = Omit<React.ComponentProps<typeof BibliothekInhalt>, 'typ'>

// The one Client Component the Bibliothek-Liste needs (issue #182): reads the
// real `?typ=` from the browser's URL and renders BibliothekInhalt with it.
// Static export has no request to read `searchParams` from at build time
// (docs/reference/react/static-export.md), so this is a Client Component,
// wrapped in a Suspense boundary (bibliothek-liste.tsx) whose fallback is the
// same BibliothekInhalt fixed at "alle" — the one markup, never duplicated.
function BibliothekListeClient(props: BibliothekInhaltOwnProps) {
	const searchParams = useSearchParams()
	const typ = parseBibliothekTyp(searchParams.get('typ'))
	return <BibliothekInhalt typ={typ} {...props} />
}

export { BibliothekListeClient }

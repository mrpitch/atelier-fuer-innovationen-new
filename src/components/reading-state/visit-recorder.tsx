'use client'

import { useEffect } from 'react'

import { recordVisit } from '@/lib/reading-state'

interface VisitRecorderProps {
	pageId: string
}

// Records this page as visited, once mounted in the browser (issue #194): a
// Server Component resolves the page and passes its content-graph id down,
// since recordVisit needs the visitor's own localStorage, not something
// available during the static build. Renders nothing, so a page's
// server-rendered HTML needs no script to read and stays the same with this
// blocked, throwing (recordVisit's own contract, reading-state/store.ts) or
// absent.
function VisitRecorder({ pageId }: VisitRecorderProps) {
	useEffect(() => {
		recordVisit(window.localStorage, pageId)
	}, [pageId])

	return null
}

export { VisitRecorder }

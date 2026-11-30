'use client'

import type * as React from 'react'

import { FeatureSection9 } from '@/components/pro-blocks/landing-page/feature-sections/feature-section-9'
import { t } from '@/lib/dictionary'
import { useStorageSync } from '@/lib/hooks/use-storage-sync'
import { rundgangLesezeichen } from '@/lib/reading-state'

import type { RundgangMitStationen } from './rundgaenge-mit-stationen'

interface RundgaengeSchritteStatusProps extends React.ComponentProps<'div'> {
	rundgaenge: readonly RundgangMitStationen[]
}

// "So funktioniert ein Rundgang"'s own fourth step, "04 · Später fortsetzen"
// (Figma T07 "begonnen" 36600:13496, issue #201): shown, with "In vier
// Schritten", once the reader has a Lesezeichen in any Rundgang, read from
// stored visits only after hydration. "In drei Schritten" and the first
// three steps alone are the server-rendered Erstbesuch default
// (rundgaenge-hub.tsx, issue #119) — a true first-time reader's own state,
// so hydrating into it never changes what they see.
//
// Spec conflict: Figma's own step 4 body reads "Ihr Fortschritt bleibt
// gespeichert – auf dieser Seite und auf der Startseite.", but the issue's
// own acceptance criteria keep the Startseite's Rundgang-Karte unchanged in
// its Erstbesuch markup — it shows no reading state at all. Built the
// dictionary string without "und auf der Startseite" so the copy doesn't
// promise something the Startseite doesn't do.
function RundgaengeSchritteStatus({ rundgaenge, ...props }: RundgaengeSchritteStatusProps) {
	const begonnen = useStorageSync(
		() =>
			rundgangLesezeichen(
				window.localStorage,
				rundgaenge.flatMap((item) => item.stationen),
			) !== undefined,
		false,
		[rundgaenge],
	)

	const steps = [
		{ title: t('rundgaenge.hub.schritt1Titel'), description: t('rundgaenge.hub.schritt1Text') },
		{ title: t('rundgaenge.hub.schritt2Titel'), description: t('rundgaenge.hub.schritt2Text') },
		{ title: t('rundgaenge.hub.schritt3Titel'), description: t('rundgaenge.hub.schritt3Text') },
		...(begonnen
			? [
					{
						title: t('rundgaenge.hub.schritt4Titel'),
						description: t('rundgaenge.hub.schritt4Text'),
					},
				]
			: []),
	]

	return (
		<FeatureSection9
			{...props}
			tagline={t(
				begonnen ? 'rundgaenge.hub.featureTaglineBegonnen' : 'rundgaenge.hub.featureTagline',
			)}
			heading={t('rundgaenge.hub.featureHeading')}
			steps={steps}
		/>
	)
}

export { RundgaengeSchritteStatus }

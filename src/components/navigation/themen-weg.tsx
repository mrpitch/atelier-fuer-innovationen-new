import { cn } from 'cn'
import Link from 'next/link'
import * as React from 'react'

import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
} from '@/components/ui/sidebar'
import { t } from '@/lib/dictionary'
import { formatTwoDigits } from '@/lib/utils/format-two-digits'

import { WegLinie } from './weg-linie'

interface ThemenWegAbschnittItem {
	readonly id: string
	readonly url: string
	readonly number: string
	readonly title: string
	readonly current: boolean
}

interface ThemenWegKapitelItem {
	readonly id: string
	readonly url: string
	readonly number: number
	readonly title: string
	// The Viertel's drawing, passed in as a node like EbenenLeiste's: the
	// Illustration lookup by real Viertel ID stays in KapitelThemenWeg.
	readonly illustration: React.ReactNode
	readonly viertelNumber: number
	readonly viertelTitle: string
	readonly current: boolean
	// Set only for the current Kapitel on an Abschnitt page (Ansicht=Abschnitt,
	// Figma 36590:9190): it expands to this list instead of being marked
	// active itself, with the current Abschnitt marked inside it.
	readonly abschnitte?: readonly ThemenWegAbschnittItem[]
	// Every one of this Kapitel's own Abschnitt ids (issue #197), regardless
	// of `abschnitte` above: the WegLinie after this Kapitel needs to know
	// whether it is itself gelesen, not just whether it's expanded.
	readonly abschnittIds: readonly string[]
}

interface ThemenWegProps extends React.ComponentProps<'div'> {
	readonly leitthemaTitle: string
	readonly kapitel: readonly ThemenWegKapitelItem[]
}

// The Themen-Weg sidebar (Figma 36590:9190, set on the kit Sidebar): every
// Kapitel of the Leitthema, the current one marked, connected by Weg-Linien
// (Figma 36531:11523). On an Abschnitt page the current Kapitel's own
// `abschnitte` expands it instead (Ansicht=Abschnitt) — issue #99. Plain data
// props, like EbenenLeiste: KapitelThemenWeg resolves them from the graph.
// Stays a Server Component: the Weg-Linie's own gelesen status is the only
// part of this sidebar that needs the browser's stored visits, so that's the
// part marked 'use client' (./weg-linie.tsx), not this whole tree.
function ThemenWeg({ leitthemaTitle, kapitel, className, ...props }: ThemenWegProps) {
	return (
		<div data-slot="themen-weg" className={cn('flex flex-col', className)} {...props}>
			<SidebarGroup>
				<SidebarGroupLabel>{t('themenWeg.heading', { title: leitthemaTitle })}</SidebarGroupLabel>
				<SidebarGroupContent>
					<SidebarMenu>
						{kapitel.map((item, index) => {
							const next = kapitel[index + 1]
							return (
								<React.Fragment key={item.id}>
									<SidebarMenuItem>
										<SidebarMenuButton
											render={<Link href={item.url} />}
											isActive={item.current && item.abschnitte === undefined}
											className="h-15 items-center gap-3 rounded-lg border border-border px-3 py-2.5"
										>
											<span className="size-8 shrink-0">{item.illustration}</span>
											<span className="flex min-w-0 flex-col gap-0.5">
												<span className="truncate text-sm font-semibold">{item.title}</span>
												<span className="truncate font-mono text-xs text-muted-foreground">
													{t('themenWeg.kapitelLabel', {
														number: item.number,
														viertelNumber: formatTwoDigits(item.viertelNumber),
														viertelTitle: item.viertelTitle,
													})}
												</span>
											</span>
										</SidebarMenuButton>
										{item.abschnitte && (
											<SidebarMenuSub>
												{item.abschnitte.map((abschnitt) => (
													<SidebarMenuSubItem key={abschnitt.id}>
														<SidebarMenuSubButton
															render={<Link href={abschnitt.url} />}
															isActive={abschnitt.current}
														>
															{t('abschnitt.numberedTitle', {
																number: abschnitt.number,
																title: abschnitt.title,
															})}
														</SidebarMenuSubButton>
													</SidebarMenuSubItem>
												))}
											</SidebarMenuSub>
										)}
									</SidebarMenuItem>
									{next && (
										<WegLinie
											first={item}
											second={next}
											ausrichtung={
												item.abschnitte || next.abschnitte ? 'ausgeklappt' : 'eingeklappt'
											}
										/>
									)}
								</React.Fragment>
							)
						})}
					</SidebarMenu>
				</SidebarGroupContent>
			</SidebarGroup>
		</div>
	)
}

export { ThemenWeg, type ThemenWegAbschnittItem, type ThemenWegKapitelItem }

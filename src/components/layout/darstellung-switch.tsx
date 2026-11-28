'use client'

import { useTheme } from 'next-themes'

import { Button } from '@/components/ui/button'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Icon } from '@/components/ui/icons'
import { t } from '@/lib/dictionary'

// The Darstellung control (glossary: Darstellung): Hell, Dunkel or System,
// through next-themes. Both icons always render and the `dark` variant
// swaps which one shows — no mounted guard, so no hydration mismatch and no
// flash on load (next-themes sets `dark` on <html> before hydration,
// theme-system.md).
function DarstellungSwitch() {
	const { theme, setTheme: handleThemeChange } = useTheme()

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="ghost"
						size="icon"
						className="relative"
						aria-label={t('layout.darstellung.trigger')}
					/>
				}
			>
				{/* eslint-disable-next-line restrictions/dark-variant-classes -- icon
				visibility, not a colour token: both icons always render and dark:
				swaps which one shows, so there's no mounted guard and no flash. */}
				<Icon iconName="sun" className="scale-100 transition-transform dark:scale-0" />
				{/* eslint-disable-next-line restrictions/dark-variant-classes -- see above */}
				<Icon iconName="moon" className="absolute scale-0 transition-transform dark:scale-100" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				{/* closeOnClick: a Darstellung pick is a single terminal action, where
				the primitive's own default (false) keeps a settings-style radio
				group open after a pick. */}
				<DropdownMenuRadioGroup value={theme} onValueChange={handleThemeChange}>
					<DropdownMenuRadioItem value="light" closeOnClick>
						{t('layout.darstellung.hell')}
					</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="dark" closeOnClick>
						{t('layout.darstellung.dunkel')}
					</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="system" closeOnClick>
						{t('layout.darstellung.system')}
					</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	)
}

export { DarstellungSwitch }

import { cn } from 'cn'
import Link from 'next/link'
import type * as React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { Icon } from '@/components/ui/icons'
import { t } from '@/lib/dictionary'

interface GithubLinkProps extends Omit<React.ComponentProps<typeof Link>, 'href'> {
	url: string
}

// The GitHub icon link (issue #164): the Werkzeugleiste's instance and the
// mobile panel's fallback both render this, reading the same
// `site.repository` address. Opens in a new tab since it leaves the site.
function GithubLink({ url, className, ...props }: GithubLinkProps) {
	return (
		<Link
			data-slot="github-link"
			href={url}
			target="_blank"
			rel="noopener noreferrer"
			aria-label={t('layout.github.ariaLabel')}
			className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), className)}
			{...props}
		>
			<Icon iconName="github" />
		</Link>
	)
}

export { GithubLink }

import { cn } from 'cn'
import type * as React from 'react'

import { DarstellungSwitch } from '@/components/layout/darstellung-switch'

// The header Werkzeugleiste (glossary: Werkzeugleiste): icon buttons that
// call a site service rather than lead to content. Today just the
// Darstellung control; stays a Server Component since DarstellungSwitch is
// the only part that needs the browser.
function Werkzeugleiste({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div data-slot="werkzeugleiste" className={cn('flex items-center gap-2', className)} {...props}>
			<DarstellungSwitch />
		</div>
	)
}

export { Werkzeugleiste }

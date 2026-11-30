import { Progress as ProgressPrimitive } from '@base-ui/react/progress'
import { cn } from 'cn'

// Xenia / Lesezeichen's own Progress bar (Figma component 36698:52502, used
// on the Startseite's "Willkommen zurück" block, issue #202): a continuous
// fill, not the segmented Fortschritt bar (fortschritt.tsx) the Rundgang-
// Leiste draws instead — a different Figma component, so it gets its own
// primitive rather than reusing that one.
function Progress({ className, ...props }: ProgressPrimitive.Root.Props) {
	return (
		<ProgressPrimitive.Root
			data-slot="progress"
			className={cn('relative h-1 w-full overflow-hidden rounded-full bg-muted', className)}
			{...props}
		>
			<ProgressPrimitive.Track data-slot="progress-track" className="block h-full w-full">
				<ProgressPrimitive.Indicator
					data-slot="progress-indicator"
					className="block h-full bg-primary"
				/>
			</ProgressPrimitive.Track>
		</ProgressPrimitive.Root>
	)
}

export { Progress }

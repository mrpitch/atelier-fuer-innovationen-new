import { ortIsViertel } from '@/components/rundgang/gangarten'
import type { Ort, Viertel, Zentrum } from '@/lib/content'

// Xenia / Stadt's own 3×3 reading order (Figma T08 "Stadtplan", issue #95):
// clockwise from Viertel 01, the Zentrum in the middle — 01 02 03 / 08 Z 04 /
// 07 06 05. `viertel` is already in its own number order (ADR-0003), so this
// just rearranges it into that reading order. Both the full Stadtplan
// (stadtplan.tsx) and the Mini-Stadtplan (mini-stadtplan.tsx) read the same
// 8 Viertel into this one order; only their tile size and layout (a grid vs.
// three fixed rows) differ.
function stadtplanOrdnung(
	viertel: readonly Viertel[],
	zentrum: Zentrum | undefined,
): (Ort | undefined)[] {
	const [v1, v2, v3, v4, v5, v6, v7, v8] = viertel
	return [v1, v2, v3, v8, zentrum, v4, v7, v6, v5]
}

export { ortIsViertel, stadtplanOrdnung }

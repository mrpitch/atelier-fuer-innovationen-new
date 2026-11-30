// The one public interface for the reader's progress on this device (issue
// #193, epic #188): every caller records a visit, asks whether a page is
// gelesen, derives a status or a Lesezeichen, or resets a Rundgang through
// here — no component reads `localStorage` itself. A storage object (the
// browser's `localStorage` in production, a fake in tests) is the module's
// one seam, passed to every function below instead of held by the module.
// createFakeStorage/createThrowingStorage are test-only (no browser, no file
// I/O), exported here so a test outside this folder builds one through the
// public API instead of its own copy (issue #196; previously duplicated in
// visit-recorder.test.tsx alone).
export { createFakeStorage, createThrowingStorage } from './fake-storage'
export { firstPaintScript } from './first-paint'
export {
	rundgangFortsetzenStation,
	rundgangLesezeichen,
	themenWegFortsetzenKapitel,
	themenWegLesezeichen,
} from './lesezeichen'
export { resetRundgang } from './reset'
export {
	gelesenKapitelCount,
	gelesenStationCount,
	kapitelStatus,
	rundgangStatus,
	stationNavStatus,
	stationNavStatuses,
	stationStatus,
	viertelStatus,
} from './status'
export type { ReadingStatus, ReadingStorage } from './types'
export { isGelesen, recordVisit, visitedAt } from './visits'

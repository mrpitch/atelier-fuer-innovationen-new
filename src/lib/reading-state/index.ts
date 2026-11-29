// The one public interface for the reader's progress on this device (issue
// #193, epic #188): every caller records a visit, asks whether a page is
// gelesen, derives a status or a Lesezeichen, or resets a Rundgang through
// here — no component reads `localStorage` itself. A storage object (the
// browser's `localStorage` in production, a fake in tests) is the module's
// one seam, passed to every function below instead of held by the module.
export { firstPaintScript } from './first-paint'
export { rundgangLesezeichen, themenWegLesezeichen } from './lesezeichen'
export { resetRundgang } from './reset'
export { kapitelStatus, rundgangStatus, stationStatus, viertelStatus } from './status'
export type { ReadingStatus, ReadingStorage } from './types'
export { isGelesen, recordVisit } from './visits'

// The one public interface for the reader's progress on this device (issue
// #193, epic #188): every caller records a visit, asks whether a page is
// gelesen, derives a status or a Lesezeichen, or resets a Rundgang through
// here — no component reads `localStorage` itself. A storage object (the
// browser's `localStorage` in production, a fake in tests) is the module's
// one seam, passed to every function below instead of held by the module.
// Test-only, re-exported so a consumer outside this folder can stand in for
// `localStorage` without a deep import past the domain boundary
// (lib-domain-deep-imports, folder-structure.md) — the duplicate fakes it
// replaced in visit-recorder.test.tsx (issue #194's own notes) are the
// alternative.
export { createFakeStorage, createThrowingStorage } from './fake-storage'
export { rundgangLesezeichen, themenWegLesezeichen } from './lesezeichen'
export { resetRundgang } from './reset'
export { kapitelStatus, rundgangStatus, stationStatus, viertelStatus } from './status'
export type { ReadingStatus, ReadingStorage } from './types'
export { isGelesen, recordVisit } from './visits'

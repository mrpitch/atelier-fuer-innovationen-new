import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { buildContentGraph } from '@/lib/content'

import { createFakeStorage } from './fake-storage'
import { kapitelStatus, rundgangStatus, stationStatus, viertelStatus } from './status'
import { recordVisit } from './visits'

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__')
const graph = buildContentGraph(path.join(fixturesDir, 'valid'))

const viertel = graph.getViertel('stadt/annaeherung')
if (!viertel) throw new Error('fixture: no Viertel "stadt/annaeherung"')
const kapitel = graph.getKapitel('leitthema/mein-kapitel')
if (!kapitel) throw new Error('fixture: no Kapitel "leitthema/mein-kapitel"')
const rundgang = graph.getRundgang('rundgaenge/besuch-im-zentrum')
if (!rundgang) throw new Error('fixture: no Rundgang "rundgaenge/besuch-im-zentrum"')
const stationen = graph.getStationenByRundgang(rundgang.id)
const [ersteStation, zweiteStation] = stationen
if (!ersteStation || !zweiteStation) throw new Error('fixture: expected two Stationen')
const abschnitte = graph.getAbschnitteByKapitel(kapitel.id)
const [ersterAbschnitt, zweiterAbschnitt] = abschnitte
if (!ersterAbschnitt || !zweiterAbschnitt) throw new Error('fixture: expected two Abschnitte')

describe('stationStatus', () => {
	it('is offen before any visit, gelesen once visited', () => {
		const storage = createFakeStorage()
		expect(stationStatus(storage, ersteStation)).toBe('offen')
		recordVisit(storage, ersteStation.id)
		expect(stationStatus(storage, ersteStation)).toBe('gelesen')
	})
})

describe('viertelStatus', () => {
	it('is offen before any visit, gelesen once visited', () => {
		const storage = createFakeStorage()
		expect(viertelStatus(storage, viertel)).toBe('offen')
		recordVisit(storage, viertel.id)
		expect(viertelStatus(storage, viertel)).toBe('gelesen')
	})

	it('stays offen when only the Viertel’s Kapitel is visited, not the Viertel itself', () => {
		const storage = createFakeStorage()
		recordVisit(storage, kapitel.id)
		expect(viertelStatus(storage, viertel)).toBe('offen')
	})
})

describe('kapitelStatus', () => {
	it('is offen when no Abschnitt is visited', () => {
		const storage = createFakeStorage()
		expect(kapitelStatus(storage, abschnitte)).toBe('offen')
	})

	it('is aktuell when some but not every Abschnitt is visited', () => {
		const storage = createFakeStorage()
		recordVisit(storage, ersterAbschnitt.id)
		expect(kapitelStatus(storage, abschnitte)).toBe('aktuell')
	})

	it('is gelesen only once every Abschnitt is visited', () => {
		const storage = createFakeStorage()
		recordVisit(storage, ersterAbschnitt.id)
		expect(kapitelStatus(storage, abschnitte)).toBe('aktuell')
		recordVisit(storage, zweiterAbschnitt.id)
		expect(kapitelStatus(storage, abschnitte)).toBe('gelesen')
	})
})

describe('rundgangStatus', () => {
	it('is offen when no Station is visited', () => {
		const storage = createFakeStorage()
		expect(rundgangStatus(storage, stationen)).toBe('offen')
	})

	it('is aktuell when some but not every Station is visited', () => {
		const storage = createFakeStorage()
		recordVisit(storage, ersteStation.id)
		expect(rundgangStatus(storage, stationen)).toBe('aktuell')
	})

	it('is gelesen only once every Station is visited', () => {
		const storage = createFakeStorage()
		recordVisit(storage, ersteStation.id)
		recordVisit(storage, zweiteStation.id)
		expect(rundgangStatus(storage, stationen)).toBe('gelesen')
	})
})

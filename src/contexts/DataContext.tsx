import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { seedMotos } from '../mocks/motos'
import { buildData, defaultFilters } from '../mocks/seed'
import type { DataState, Filters, Hazard, HazardKind, Leg, Notice, RoadPos, ScenarioId, Severity, StationInfo, Trip } from '../types'
import { edgeById, legsLength, toMeters } from '../utils/network'
import { storage } from '../utils/storage'
import { describeStations, rideCost } from '../utils/stations'

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const now = () => new Date().toISOString()

function withNotice(s: DataState, key: string, params?: Notice['params'], tone: Notice['tone'] = 'info'): DataState {
  return { ...s, notices: [{ id: uid('n'), key, params, at: now(), read: false, tone }, ...s.notices].slice(0, 20) }
}

/** Stored data is only trusted if every road it points to still exists. */
function loadData(): DataState {
  const saved = storage.get<DataState>('data')
  const valid = saved && saved.hazards.every((h) => edgeById.has(h.at.edge)) && saved.trips.every((t) => t.legs.every((l) => edgeById.has(l.edge)))
  if (!valid) return buildData()
  // What the user changed is kept, the catalog side of each moto always comes from the current seed.
  const seed = new Map(seedMotos().map((m) => [m.id, m]))
  return { ...saved, motos: saved.motos.map((m) => { const q = seed.get(m.id); return q ? { ...m, model: q.model, category: q.category, engine: q.engine, power: q.power, fullRangeKm: q.fullRangeKm, note: q.note } : m }) }
}

function useDataStore() {
  const [state, setState] = useState<DataState>(loadData)
  const [filters, setFilters] = useState<Filters>(() => ({ ...defaultFilters, ...storage.get<Filters>('filters') }))
  useEffect(() => storage.set('data', state), [state])
  useEffect(() => storage.set('filters', filters), [filters])

  const actions = useMemo(() => {
    const patchMoto = (s: DataState, id: string, p: Partial<DataState['motos'][number]>) => ({ ...s, motos: s.motos.map((m) => (m.id === id ? { ...m, ...p } : m)) })
    const patchHazard = (id: string, f: (h: Hazard) => Hazard) => setState((s) => ({ ...s, hazards: s.hazards.map((h) => (h.id === id ? f(h) : h)) }))
    return {
      toggleFavorite: (id: string) => setState((s) => ({ ...s, favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),

      reserve: (motoId: string) => setState((s) => {
        const m = s.motos.find((q) => q.id === motoId)!
        if (s.rental || m.status !== 'available' || !m.stationId) return s
        return withNotice({ ...patchMoto(s, motoId, { status: 'reserved' }), rental: { motoId, state: 'reserved', originId: m.stationId, since: now() } }, 'notice.reserved', { code: m.code }, 'success')
      }),
      cancelReservation: () => setState((s) => (s.rental?.state === 'reserved' ? { ...patchMoto(s, s.rental.motoId, { status: 'available' }), rental: null } : s)),
      startRide: (stationName: string) => setState((s) => {
        if (s.rental?.state !== 'reserved') return s
        const m = s.motos.find((q) => q.id === s.rental!.motoId)!
        return withNotice({ ...patchMoto(s, m.id, { status: 'riding', stationId: null }), rental: { ...s.rental, state: 'riding', since: now() } }, 'notice.rideStarted', { code: m.code, station: stationName }, 'success')
      }),
      /** Docks the active moto, charges the ride and writes it to the history. */
      finishRide: (dest: StationInfo, legs: Leg[], minutes: number) => setState((s) => {
        if (s.rental?.state !== 'riding') return s
        const m = s.motos.find((q) => q.id === s.rental!.motoId)!
        const distanceM = Math.round(toMeters(legsLength(legs))), durationMin = Math.max(1, Math.round(minutes))
        const trip: Trip = { id: uid('tr'), motoId: m.id, fromId: s.rental.originId, toId: dest.id, startedAt: new Date(Date.now() - durationMin * 60000).toISOString(), durationMin, distanceM, cost: rideCost(m, durationMin), legs, fresh: true }
        const used = (distanceM / 1000 / m.fullRangeKm) * 100
        const next = patchMoto(s, m.id, { status: 'available', stationId: dest.id, energy: Math.max(1, Math.round(m.energy - used)), odometerKm: Math.round(m.odometerKm + distanceM / 1000), serviceInKm: Math.max(0, Math.round(m.serviceInKm - distanceM / 1000)) })
        return withNotice({ ...next, rental: null, trips: [trip, ...s.trips] }, 'notice.rideFinished', { station: dest.name }, 'success')
      }),

      reportHazard: (kind: HazardKind, severity: Severity, at: RoadPos, note: string) => {
        const h: Hazard = { id: uid('hz'), kind, severity, at: { edge: at.edge, d: at.d }, note, reporter: 'you', reportedAt: now(), status: 'active', review: 'pending', confirmations: 1, mine: true }
        setState((s) => ({ ...s, hazards: [h, ...s.hazards] }))
        return h
      },
      toggleHazard: (id: string) => patchHazard(id, (h) => ({ ...h, status: h.status === 'active' ? 'resolved' : 'active' })),
      confirmHazard: (id: string) => patchHazard(id, (h) => ({ ...h, review: 'confirmed', confirmations: h.confirmations + 1 })),
      removeHazard: (id: string) => setState((s) => ({ ...s, hazards: s.hazards.filter((h) => h.id !== id) })),

      transfer: (motoId: string, stationId: string) => setState((s) => patchMoto(s, motoId, { stationId })),
      setMaintenance: (motoId: string, on: boolean) => setState((s) => patchMoto(s, motoId, { status: on ? 'maintenance' : 'available' })),

      notify: (key: string, params?: Notice['params'], tone?: Notice['tone']) => setState((s) => withNotice(s, key, params, tone)),
      readNotices: () => setState((s) => (s.notices.some((n) => !n.read) ? { ...s, notices: s.notices.map((n) => ({ ...n, read: true })) } : s)),
      loadScenario: (id: ScenarioId) => setState(buildData(id)),
      resetFilters: () => setFilters(defaultFilters),
    }
  }, [])

  const patchFilters = useCallback((p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p })), [])
  const stations = useMemo(() => describeStations(state.motos, filters.categories), [state.motos, filters.categories])
  const allStations = useMemo(() => describeStations(state.motos), [state.motos])
  const filterCount = filters.categories.length + filters.severities.length + (filters.stationStatus !== 'any' ? 1 : 0) + (filters.minRange ? 1 : 0) + (filters.favoritesOnly ? 1 : 0)
  return { ...state, ...actions, filters, patchFilters, filterCount, stations, allStations }
}

const Ctx = createContext<ReturnType<typeof useDataStore>>(null!)
export const DataProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useDataStore()}>{children}</Ctx.Provider>
export const useData = () => useContext(Ctx)

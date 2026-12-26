import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { DataState, RoadPos, ViewId } from '../types'
import { storage } from '../utils/storage'

export interface Focus { x: number; y: number; k?: number; bounds?: { x0: number; y0: number; x1: number; y1: number }; nonce: number }
const VIEWS: ViewId[] = ['map', 'stations', 'fleet', 'hazards', 'trips', 'ops']
const parseHash = () => {
  const [view, query] = location.hash.replace(/^#\/?/, '').split('?')
  return { view: VIEWS.includes(view as ViewId) ? (view as ViewId) : 'map', station: new URLSearchParams(query).get('station') }
}

function useUIStore() {
  const [view, setViewState] = useState<ViewId>(() => parseHash().view)
  const [stationId, selectStation] = useState<string | null>(() => parseHash().station)
  const [hazardId, selectHazard] = useState<string | null>(() => (parseHash().station || !matchMedia('(min-width: 1080px)').matches ? null : 'hz-01'))
  const [motoId, selectMoto] = useState(() => storage.get<DataState>('data')?.rental?.motoId ?? 'mt-2841')
  const [previewTripId, previewTrip] = useState<string | null>(null)
  const [tripDrawerId, openTrip] = useState<string | null>(null)
  const [bookingId, openBooking] = useState<string | null>(null)
  const [report, setReport] = useState<{ stage: 'pick' } | { stage: 'form'; at: RoadPos } | null>(null)
  const [focus, setFocus] = useState<Focus | null>(null)
  const [sheet, setSheet] = useState<'peek' | 'half' | 'full'>('peek')
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    const on = () => { const p = parseHash(); setViewState(p.view); openBooking(null); openTrip(null); if (p.station) selectStation(p.station) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  const setView = useCallback((v: ViewId) => { if (parseHash().view !== v) location.hash = `/${v}`; setViewState(v) }, [])
  const focusOn = useCallback((f: Omit<Focus, 'nonce'>) => setFocus({ ...f, nonce: Math.random() }), [])

  return useMemo(() => ({
    view, setView, stationId, selectStation, hazardId, selectHazard, motoId, selectMoto, previewTripId, previewTrip, tripDrawerId, openTrip,
    bookingId, openBooking, report, setReport, focus, focusOn, sheet, setSheet, confirmReset, setConfirmReset,
  }), [view, setView, stationId, hazardId, motoId, previewTripId, tripDrawerId, bookingId, report, focus, focusOn, sheet, confirmReset])
}
const Ctx = createContext<ReturnType<typeof useUIStore>>(null!)
export const UIProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useUIStore()}>{children}</Ctx.Provider>
export const useUI = () => useContext(Ctx)

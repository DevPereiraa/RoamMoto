import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buildJourney } from '../mocks/seed'
import type { Hazard, Journey, RoadPos, StationInfo } from '../types'
import { buildPath, cutLegs, edgeById, findRoute, hazardsAlong, legsLength, nodeToRoad, rideMinutes, toMeters, walkMinutes } from '../utils/network'
import { storage } from '../utils/storage'
import { useData } from './DataContext'
import { useToast } from './ToastContext'

interface Saved { journey: Journey | null; s: number; rider: RoadPos }
/** World units per second at 1x. Fast enough to follow, slow enough to read the alerts. */
const PACE = 7
const ALERT_AT = 130

export function closest(from: RoadPos, list: StationInfo[]) {
  let best: StationInfo | null = null, min = Infinity
  for (const st of list) { const d = legsLength(findRoute(from, st.nodeId).legs); if (d < min) { min = d; best = st } }
  return best
}

function useNavigationStore() {
  const data = useData(), toast = useToast()
  const [initial] = useState<Saved>(() => {
    const saved = storage.get<Saved>('journey')
    // Ignore a stored route that no longer matches the road network.
    const valid = saved && edgeById.has(saved.rider?.edge) && (saved.journey?.legs ?? []).every((l) => edgeById.has(l.edge))
    return valid ? saved : { ...buildJourney(), rider: nodeToRoad('saltpan') }
  })
  const [journey, setJourney] = useState<Journey | null>(initial.journey)
  const [rider, setRider] = useState<RoadPos>(initial.rider)
  const [s, setS] = useState(initial.s)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(4)
  const alerted = useRef(new Set<string>())
  const planRef = useRef<(station: StationInfo) => void>(() => {})

  const riding = data.rental?.state === 'riding'
  const path = useMemo(() => (journey ? buildPath(journey.legs) : null), [journey])
  const active = useMemo(() => data.hazards.filter((h) => h.status === 'active'), [data.hazards])
  const onRoute = useMemo(() => (journey ? hazardsAlong(journey.legs, active) : []), [journey, active])
  const dest = data.allStations.find((q) => q.id === journey?.destId) ?? null
  const position: RoadPos = useMemo(() => (journey ? cutLegs(journey.legs, s).pos : rider), [journey, s, rider])

  // Latest values for the animation loop and for callbacks that must stay stable.
  const live = useRef({ journey, s, position, riding, onRoute, dest, active, data })
  live.current = { journey, s, position, riding, onRoute, dest, active, data }

  useEffect(() => {
    if (playing) { const id = setInterval(() => storage.set('journey', { journey: live.current.journey, s: live.current.s, rider: live.current.position }), 1500); return () => clearInterval(id) }
    storage.set('journey', { journey, s, rider: position })
  }, [playing, journey, s, position])

  const arrive = useCallback(() => {
    const { journey: j, dest: d, riding: r, data: store } = live.current
    if (!j || !d) return
    setPlaying(false)
    if (r && d.spots === 0) {
      // No bay here: keep the ride open and carry on to the closest station that has one.
      const next = closest(live.current.position, store.allStations.filter((q) => q.spots > 0 && q.id !== d.id))
      if (next) planRef.current(next)
      return toast('toast.arrivedFull', { station: d.name, next: next?.name ?? '' }, 'warn')
    }
    setJourney(null); setS(0); setRider(nodeToRoad(d.nodeId)); alerted.current.clear()
    if (!r) return toast('toast.arrived', { station: d.name })
    store.finishRide(d, j.legs, rideMinutes(j.legs))
    toast('toast.rideFinished', { station: d.name })
  }, [toast])

  useEffect(() => {
    if (!playing || !path) return
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const dt = Math.min(0.4, (t - last) / 1000)
      last = t
      const next = Math.min(path.length, live.current.s + dt * PACE * speed)
      for (const { hazard, s: at } of live.current.onRoute) {
        if (at > next && at - next < ALERT_AT && !alerted.current.has(hazard.id)) {
          alerted.current.add(hazard.id)
          toast('toast.hazardNear', { kind: hazard.kind, distance: Math.round(toMeters(at - next) / 10) * 10 }, 'warn')
        }
      }
      setS(next)
      live.current.s = next
      if (next >= path.length) return arrive()
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, path, speed, arrive, toast])

  /** Plan from the current position. Distance already travelled in this journey is kept. */
  const planTo = useCallback((station: Pick<StationInfo, 'id' | 'nodeId' | 'name'>, avoid: Hazard[] = [], play = false) => {
    const { journey: j, s: at, position: pos, riding: r } = live.current
    const { legs, blocked } = findRoute(pos, station.nodeId, avoid)
    if (!legs.length) { toast('toast.alreadyThere', { station: station.name }, 'info'); return false }
    const done = r && j ? cutLegs(j.legs, at).done : []
    setJourney({ legs: [...done, ...legs], destId: station.id, avoid: avoid.map((h) => h.id), startedAt: j?.startedAt ?? new Date().toISOString() })
    setS(legsLength(done))
    setPlaying(play)
    alerted.current.clear()
    return !blocked
  }, [toast])
  planRef.current = planTo

  const detour = useCallback((hazard: Hazard) => {
    const { journey: j, dest: d, active: list } = live.current
    if (!j || !d) return false
    const avoid = [...list.filter((h) => j.avoid.includes(h.id) && h.id !== hazard.id), hazard]
    const { blocked } = findRoute(live.current.position, d.nodeId, avoid)
    if (blocked) { toast('toast.noDetour', undefined, 'warn'); return false }
    const before = legsLength(j.legs) - live.current.s
    const { legs } = findRoute(live.current.position, d.nodeId, avoid)
    planTo(d, avoid, false)
    toast('toast.detour', { distance: Math.max(0, Math.round(toMeters(legsLength(legs) - before) / 10) * 10) })
    return true
  }, [planTo, toast])

  const stop = useCallback(() => {
    // A ride in progress must keep its track, otherwise the trip would lose distance.
    if (live.current.riding) return setPlaying(false)
    setRider(live.current.position); setPlaying(false); setJourney(null); setS(0)
  }, [])
  const placeRider = useCallback((nodeId: string) => { setPlaying(false); setJourney(null); setS(0); setRider(nodeToRoad(nodeId)) }, [])
  const reset = useCallback(() => {
    const d = buildJourney()
    alerted.current.clear(); setPlaying(false); setJourney(d.journey); setS(d.s); setRider(nodeToRoad('saltpan'))
  }, [])

  const remaining = path ? toMeters(path.length - s) : 0
  const eta = journey ? (() => { const left = rideMinutes(journey.legs) * (1 - s / (path!.length || 1)); return riding ? left : walkMinutes(remaining) })() : 0
  return { journey, path, s, playing, setPlaying, speed, setSpeed, onRoute, dest, position, riding, remaining, eta, planTo, detour, stop, placeRider, reset }
}

type Nav = ReturnType<typeof useNavigationStore>
const Ctx = createContext<Nav>(null!)
export const NavigationProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useNavigationStore()}>{children}</Ctx.Provider>
export const useNavigation = () => useContext(Ctx)

/** Distances from the rider to every station, recomputed only when the rider settles somewhere. */
export function useStationDistances() {
  const { position, playing } = useNavigation(), { allStations } = useData()
  const frozen = useRef(position)
  if (!playing) frozen.current = position
  const { edge, d } = frozen.current
  return useMemo(() => {
    const pos = { edge, d }
    return new Map(allStations.map((st) => {
      const { legs } = findRoute(pos, st.nodeId)
      const meters = toMeters(legsLength(legs))
      return [st.id, { meters, walk: walkMinutes(meters), ride: rideMinutes(legs), legs }]
    }))
    // Station positions are static, only the rider matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edge, d])
}

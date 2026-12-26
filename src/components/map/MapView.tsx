import clsx from 'clsx'
import { Crosshair, Minus, Plus, Share, SlidersHorizontal, TriangleAlert, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNavigation } from '../../contexts/NavigationContext'
import { usePrefs } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { useMapView } from '../../hooks/useMapView'
import { buildPath, locate, nearestRoad, pointOnPath } from '../../utils/network'
import { stationMatches } from '../../utils/filters'
import { FilterPanel } from '../layout/FilterPanel'
import { Button, IconButton } from '../ui/Button'
import { Popover } from '../ui/Popover'
import { HazardCard } from './HazardCard'
import { RiderMarker, StationPin, HazardPin } from './MapMarkers'
import { RoadLayer, RouteLayer, TerrainLayer, TripLayer } from './MapLayers'
import { RoutePlayer } from './RoutePlayer'
import { StationCard } from './StationCard'

const START = { cx: 1395, cy: 745, k: 1, b: 0 }
const CARD_W = 392, CARD_H = 318, HZ_W = 280

export function MapView() {
  const { theme, i18n } = usePrefs(), { t } = i18n
  const data = useData(), nav = useNavigation(), ui = useUI(), toast = useToast(), desktop = useIsDesktop()
  const map = useMapView(desktop ? START : { ...START, cy: 898, k: 0.58 }), { view, size, project } = map
  const [follow, setFollow] = useState(true), [headingUp, setHeadingUp] = useState(false)

  const trip = data.trips.find((q) => q.id === ui.previewTripId)
  const tripPath = useMemo(() => (trip ? buildPath(trip.legs) : null), [trip])
  const rider = nav.path ? pointOnPath(nav.path, nav.s) : { ...locate(nav.position), angle: 0 }
  const heading = nav.path ? rider.angle : 0

  const { fly, jump, target } = map
  useEffect(() => {
    const f = ui.focus
    if (!f || !size.w) return
    setFollow(false)
    if (f.bounds) {
      const { x0, y0, x1, y1 } = f.bounds
      fly({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 + (desktop ? -30 : 80), k: Math.min(1.8, size.w / (x1 - x0 + 300), size.h / (y1 - y0 + (desktop ? 460 : 620))), b: 0 })
    } else fly({ cx: f.x, cy: f.y + (desktop ? 0 : 60), k: f.k ?? Math.max(1, target.current.k) })
    // Only react to a new focus request, or to the first measured size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ui.focus, size.w > 0])

  // Playing always brings the camera back to the ride, wherever play was pressed.
  useEffect(() => { if (nav.playing) { setFollow(true); ui.previewTrip(null) } }, [nav.playing, ui.previewTrip])

  // Camera follows the rider while the simulation runs.
  useEffect(() => {
    if (!nav.playing || !follow) return
    const v = target.current, turn = headingUp ? ((-heading - v.b + 540) % 360) - 180 : 0
    jump({ ...v, cx: v.cx + (rider.x - v.cx) * 0.06, cy: v.cy + (rider.y + (desktop ? 0 : 50) - v.cy) * 0.06, b: v.b + turn * 0.05 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav.s])

  const select = useCallback((id: string) => { ui.selectStation(id); if (!desktop) ui.selectHazard(null) }, [ui, desktop])
  const selectHazard = (id: string) => { ui.selectHazard(id); if (!desktop) ui.selectStation(null) }
  const stations = data.stations.filter((s) => s.id === ui.stationId || stationMatches(s, data.filters, data.favorites))
  const hazards = data.hazards.filter((h) => h.status === 'active' && (h.id === ui.hazardId || !data.filters.severities.length || data.filters.severities.includes(h.severity)))
  const station = data.allStations.find((s) => s.id === ui.stationId), hazard = hazards.find((h) => h.id === ui.hazardId)
  const totals = stations.reduce((a, s) => ({ m: a.m + s.available, p: a.p + s.spots }), { m: 0, p: 0 })
  const picking = ui.report?.stage === 'pick'

  const place = (p: { x: number; y: number }, w: number, h: number, side: 'left' | 'right') => {
    const right = p.x + 30, left = p.x - 30 - w, fitsR = right + w < size.w - 12, fitsL = left > 40
    const x = side === 'right' ? (fitsR || !fitsL ? right : left) : fitsL || !fitsR ? left : right
    return { x: Math.max(desktop ? 40 : 12, Math.min(size.w - w - 12, x)), y: Math.max(150, Math.min(size.h - h - (nav.journey && x < 420 ? 220 : 46), p.y - 10)) }
  }
  const visible = (p: { x: number; y: number }) => !(p.x < 270 && p.y < 180) && p.x > -20 && p.y > (desktop ? 92 : 64) && p.x < size.w + 20 && p.y < size.h + 20
  const sp = station && project(station), hp = hazard && project(locate(hazard.at)), rp = project(rider)
  const sPos = sp && place(sp, CARD_W, CARD_H, 'right'), hPos = hp && place(hp, HZ_W, 176, nav.onRoute.some((o) => o.hazard.id === hazard.id) ? 'left' : 'right')

  const share = async () => {
    const url = `${location.origin}${location.pathname}#/map${ui.stationId ? `?station=${ui.stationId}` : ''}`
    try { await navigator.clipboard.writeText(url); toast('toast.linkCopied') } catch { toast('toast.linkFailed', undefined, 'warn') }
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#3b2c24] text-white dark:bg-[#0d1014]">
      <div ref={map.ref} tabIndex={0} role="application" aria-label={t('map.aria')} className={clsx('absolute inset-0 touch-none outline-offset-[-6px]', picking ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing')}
        {...map.gestures}
        onPointerMove={(e) => { map.gestures.onPointerMove(e); if (e.buttons && map.wasDrag()) setFollow(false) }}
        onClick={(e) => {
          if (map.wasDrag() || !picking) return
          const r = e.currentTarget.getBoundingClientRect(), p = map.unproject(e.clientX - r.left, e.clientY - r.top), road = nearestRoad(p.x, p.y)
          if (road.gap > 90) return toast('toast.offRoad', undefined, 'warn')
          ui.setReport({ stage: 'form', at: { edge: road.edge, d: road.d } })
        }}
        onDoubleClick={() => !picking && map.zoomBy(1.6)}
        onKeyDown={(e) => {
          const d = 90 / view.k, m: Record<string, () => void> = { ArrowLeft: () => fly({ cx: view.cx - d }, 200), ArrowRight: () => fly({ cx: view.cx + d }, 200), ArrowUp: () => fly({ cy: view.cy - d }, 200), ArrowDown: () => fly({ cy: view.cy + d }, 200), '+': () => map.zoomBy(1.35), '=': () => map.zoomBy(1.35), '-': () => map.zoomBy(1 / 1.35) }
          if (m[e.key]) { e.preventDefault(); setFollow(false); m[e.key]() }
        }}>
        <TerrainLayer view={view} size={size} />
        <svg width={size.w} height={size.h} className="absolute inset-0" aria-hidden>
          <g transform={`translate(${size.w / 2} ${size.h / 2}) rotate(${view.b}) scale(${view.k}) translate(${-view.cx} ${-view.cy})`}>
            <RoadLayer night={theme === 'dark'} />
            {nav.path && !tripPath && <RouteLayer path={nav.path} s={nav.s} hazards={nav.onRoute} k={view.k} riding={nav.riding} />}
            {tripPath && <TripLayer path={tripPath} k={view.k} />}
          </g>
        </svg>
      </div>

      {size.w > 0 && <>
        {stations.map((s) => { const p = project(s); return (visible(p) || (s.id === ui.stationId && p.x > 0 && p.y > 0)) && <StationPin key={s.id} station={s} x={Math.round(p.x * 10) / 10} y={Math.round(p.y * 10) / 10} selected={s.id === ui.stationId} small={view.k < 0.8} onSelect={select} /> })}
        {hazards.map((h) => { const p = project(locate(h.at)); return visible(p) && <HazardPin key={h.id} hazard={h} x={p.x} y={p.y} selected={h.id === ui.hazardId} onRoute={nav.onRoute.some((o) => o.hazard.id === h.id && o.s > nav.s)} onSelect={selectHazard} /> })}
        <RiderMarker x={rp.x} y={rp.y} angle={heading + view.b} moving={nav.playing} />
      </>}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-60 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="pointer-events-none absolute top-[78px] left-5 lg:top-[108px] lg:left-8">
        <h1 className="text-[22px] leading-tight lg:text-[28px]">{t('map.title')}</h1>
        <p className="tnum mt-1 text-[15px] text-white/90 lg:mt-2 lg:text-[16px]">{t('station.motosCount', { count: totals.m })} · {t('station.spotsCount', { count: totals.p })}</p>
      </div>
      <div className="absolute top-[78px] right-4 z-20 flex gap-2 lg:top-[108px] lg:right-8">
        <IconButton tone="glass" tip="bottom" label={t('hazard.report')} onClick={() => ui.setReport({ stage: 'pick' })}><TriangleAlert size={20} strokeWidth={1.6} /></IconButton>
        <Popover className="w-[min(350px,calc(100vw-32px))] max-lg:-right-13" trigger={({ open, toggle }) => <IconButton tone="glass" tip={open ? 'none' : 'bottom'} aria-expanded={open} label={t('filter.title')} badge={data.filterCount} onClick={toggle}><SlidersHorizontal size={20} strokeWidth={1.6} /></IconButton>}>{() => <FilterPanel />}</Popover>
        <IconButton tone="glass" tip="bottom" label={t('map.share')} onClick={share}><Share size={19} strokeWidth={1.6} /></IconButton>
      </div>

      {(picking || trip) && (
        <div className="absolute top-[150px] left-1/2 z-20 flex max-w-[calc(100%-32px)] -translate-x-1/2 animate-rise items-center gap-2 rounded-full bg-[#1c1c1c] py-1.5 pr-1.5 pl-5 text-[15px] shadow-xl lg:top-[172px]">
          <span className="truncate">{picking ? t('hazard.pickHint') : t('trip.viewing', { from: data.allStations.find((s) => s.id === trip!.fromId)!.name, to: data.allStations.find((s) => s.id === trip!.toId)!.name })}</span>
          <button type="button" aria-label={t('action.close')} onClick={() => (picking ? ui.setReport(null) : ui.previewTrip(null))} className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/25"><X size={16} /></button>
        </div>
      )}

      {!picking && desktop && hazard && hp && hPos && visible(hp) && <HazardCard key={hazard.id} hazard={hazard} className="absolute top-0 left-0 z-10 w-[280px]" style={{ left: hPos.x, top: hPos.y }} />}
      {!picking && desktop && station && sp && sPos && visible(sp) && <StationCard station={station} className="absolute z-10 w-[392px]" style={{ left: sPos.x, top: sPos.y }} />}

      <div className="absolute right-4 bottom-[176px] z-10 flex flex-col gap-2 lg:right-8 lg:bottom-8">
        <IconButton tone="glass" tip="left" aria-pressed={headingUp} label={t(headingUp ? 'map.northUp' : 'map.headingUp')} onClick={() => { fly({ b: headingUp ? 0 : -heading }); setHeadingUp(!headingUp) }}>
          <svg width="24" height="24" viewBox="-12 -12 24 24" style={{ transform: `rotate(${view.b}deg)` }}><path d="M0-10 4 0h-8Z" fill="#fff" /><path d="M0 10 4 0h-8Z" fill="#fff" fillOpacity=".4" /></svg>
        </IconButton>
        {desktop && <><IconButton tone="glass" tip="left" label={t('map.zoomIn')} onClick={() => map.zoomBy(1.45)}><Plus size={21} strokeWidth={1.5} /></IconButton>
        <IconButton tone="glass" tip="left" label={t('map.zoomOut')} onClick={() => map.zoomBy(1 / 1.45)}><Minus size={21} strokeWidth={1.5} /></IconButton></>}
        <IconButton tone="glass" tip="left" label={t('map.recenter')} onClick={() => { setFollow(true); fly({ cx: rider.x, cy: rider.y + (desktop ? 0 : 60), k: 1.25, b: headingUp ? -heading : 0 }) }}><Crosshair size={20} strokeWidth={1.6} /></IconButton>
      </div>

      {desktop ? <RoutePlayer className="absolute bottom-8 left-8 z-10 w-[min(380px,calc(100%-130px))]" /> : (
        <div className="absolute inset-x-3 bottom-[172px] z-10 mx-auto max-w-[460px]">
          {!picking && station ? <StationCard station={station} className="mb-10" /> : !picking && hazard ? <HazardCard key={hazard.id} hazard={hazard} className="mr-auto mb-10 w-[290px]" /> : <RoutePlayer className="mr-14" />}
        </div>
      )}
      {!nav.journey && desktop && ui.stationId === null && <div className="absolute bottom-8 left-8 z-10"><Button tone="glass" onClick={() => ui.setView('stations')}>{t('map.chooseStation')}</Button></div>}
    </div>
  )
}

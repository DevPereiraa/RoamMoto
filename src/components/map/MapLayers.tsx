import { memo, useMemo } from 'react'
import { usePrefs } from '../../contexts/PreferencesContext'
import type { Hazard } from '../../types'
import { edges, slicePath, toSvg, WORLD, type Path } from '../../utils/network'
import type { View } from '../../hooks/useMapView'

const OPEN_ROADS = edges.filter((e) => !e.city).map((e) => toSvg(e.pts.map(([x, y]) => ({ x, y })))).join('')
const CITY_ROADS = edges.filter((e) => e.city).map((e) => toSvg(e.pts.map(([x, y]) => ({ x, y })))).join('')

/** Pre-rendered relief plus drifting haze. See scripts/generate-terrain.mjs. */
export function TerrainLayer({ view, size }: { view: View; size: { w: number; h: number } }) {
  const { theme } = usePrefs()
  const m = (k: number, depth: number) => `translate(${size.w / 2}px,${size.h / 2}px) rotate(${view.b}deg) scale(${k}) translate(${-view.cx * depth}px,${-view.cy * depth}px)`
  return (
    <>
      <img src={theme === 'dark' ? '/terrain-night.webp' : '/terrain-day.webp'} alt="" draggable={false} className="absolute top-0 left-0 max-w-none origin-top-left select-none" style={{ width: WORLD.w, height: WORLD.h, transform: m(view.k, 1) }} />
      <div className="pointer-events-none absolute inset-0" style={{ opacity: Math.max(0, 1.5 - view.k * 0.62) * (theme === 'dark' ? 0.2 : 0.9), maskImage: 'radial-gradient(ellipse 62% 60% at 58% 55%, transparent 40%, #000 100%)' }}>
        <img src="/clouds.webp" alt="" className="absolute top-0 left-0 max-w-none origin-top-left" style={{ width: WORLD.w, height: WORLD.h, transform: m(view.k * 1.25, 0.94) }} />
      </div>
    </>
  )
}

export const RoadLayer = memo(function RoadLayer({ night }: { night: boolean }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={OPEN_ROADS} stroke={night ? '#8d96a3' : '#d9bfa6'} strokeOpacity={night ? 0.35 : 0.5} strokeWidth="8.500" />
      <path d={OPEN_ROADS} stroke={night ? '#23282f' : '#5a4c43'} strokeWidth="6" />
      <path d={CITY_ROADS} stroke={night ? '#c79a55' : '#efe1cf'} strokeOpacity={night ? 0.5 : 0.55} strokeWidth="5" />
    </g>
  )
})

/** Dangerous stretches are drawn like hazard tape. */
const DANGER_SPAN = 42
export function RouteLayer({ path, s, hazards, k, riding }: { path: Path; s: number; hazards: { hazard: Hazard; s: number }[]; k: number; riding: boolean }) {
  const px = 1 / k
  const ahead = useMemo(() => toSvg(slicePath(path, s, path.length)), [path, s])
  const behind = s > 0.5 ? toSvg(slicePath(path, 0, s)) : ''
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={ahead} stroke="#141414" strokeOpacity=".72" strokeWidth={Math.max(7, 10 * px)} />
      <path d={ahead} stroke="#fff" strokeWidth={3.2 * px} strokeDasharray={`${7 * px} ${6.5 * px}`} />
      {hazards.filter((h) => h.s + DANGER_SPAN > s).map(({ hazard, s: at }) => {
        const d = toSvg(slicePath(path, Math.max(s, at - DANGER_SPAN), Math.min(path.length, at + DANGER_SPAN)))
        return <g key={hazard.id}><path d={d} stroke="#141414" strokeWidth={Math.max(7, 10 * px)} /><path d={d} stroke="#fff" strokeWidth={7 * px} strokeLinecap="butt" /><path d={d} stroke="#141414" strokeWidth={7 * px} strokeLinecap="butt" strokeDasharray={`${5 * px} ${5 * px}`} /></g>
      })}
      {behind && riding && <><path d={behind} stroke="#141414" strokeOpacity=".72" strokeWidth={Math.max(7, 10 * px)} /><path d={behind} stroke="#fff" strokeWidth={5 * px} /></>}
      {behind && !riding && <path d={behind} stroke="#fff" strokeOpacity=".45" strokeWidth={3 * px} />}
    </g>
  )
}

export function TripLayer({ path, k }: { path: Path; k: number }) {
  const d = useMemo(() => toSvg(path.pts), [path]), px = 1 / k, a = path.pts[0], b = path.pts[path.pts.length - 1]
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#141414" strokeOpacity=".7" strokeWidth={11 * px} /><path d={d} stroke="#fff" strokeWidth={5 * px} />
      <circle cx={a.x} cy={a.y} r={8 * px} fill="#141414" stroke="#fff" strokeWidth={4 * px} /><circle cx={b.x} cy={b.y} r={9 * px} fill="#fff" stroke="#141414" strokeWidth={3 * px} />
    </g>
  )
}

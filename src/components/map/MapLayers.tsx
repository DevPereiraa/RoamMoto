import { memo, useMemo } from 'react'
import { usePrefs } from '../../contexts/PreferencesContext'
import type { Hazard } from '../../types'
import { edges, slicePath, toSvg, WORLD, type Path } from '../../utils/network'
import type { View } from '../../hooks/useMapView'

const OPEN_ROADS = edges.filter((e) => !e.city).map((e) => toSvg(e.pts.map(([x, y]) => ({ x, y })))).join('')
const CITY_ROADS = edges.filter((e) => e.city).map((e) => toSvg(e.pts.map(([x, y]) => ({ x, y })))).join('')

/** Pre-rendered topographic sheet. See scripts/generate-terrain.mjs. */
export function TerrainLayer({ view, size }: { view: View; size: { w: number; h: number } }) {
  const { theme } = usePrefs()
  const transform = `translate(${size.w / 2}px,${size.h / 2}px) rotate(${view.b}deg) scale(${view.k}) translate(${-view.cx}px,${-view.cy}px)`
  return <img src={theme === 'dark' ? '/terrain-night.webp' : '/terrain-day.webp'} alt="" draggable={false} className="absolute top-0 left-0 max-w-none origin-top-left select-none" style={{ width: WORLD.w, height: WORLD.h, transform }} />
}

export const RoadLayer = memo(function RoadLayer({ night }: { night: boolean }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={CITY_ROADS} stroke={night ? '#0b2219' : '#9aa79f'} strokeWidth="8" />
      <path d={OPEN_ROADS} stroke={night ? '#06150f' : '#6d8176'} strokeWidth="9" />
      <path d={CITY_ROADS} stroke={night ? '#7a9486' : '#fff'} strokeWidth="5.500" />
      <path d={OPEN_ROADS} stroke={night ? '#8fa99b' : '#fff'} strokeWidth="6" />
    </g>
  )
})

const DANGER_SPAN = 42
export function RouteLayer({ path, s, hazards, k, riding }: { path: Path; s: number; hazards: { hazard: Hazard; s: number }[]; k: number; riding: boolean }) {
  const px = 1 / k
  const ahead = useMemo(() => toSvg(slicePath(path, s, path.length)), [path, s])
  const behind = s > 0.5 ? toSvg(slicePath(path, 0, s)) : ''
  const casing = Math.max(12, 13 * px), fill = 7 * px
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {behind && <><path d={behind} stroke="#0a3b2c" strokeWidth={casing} /><path d={behind} stroke={riding ? '#7fae98' : '#a9bdb3'} strokeWidth={fill} /></>}
      <path d={ahead} stroke="#0a3b2c" strokeWidth={casing} /><path d={ahead} stroke="#ffcd1c" strokeWidth={fill} />
      {hazards.filter((h) => h.s + DANGER_SPAN > s).map(({ hazard, s: at }) => <path key={hazard.id} d={toSvg(slicePath(path, Math.max(s, at - DANGER_SPAN), Math.min(path.length, at + DANGER_SPAN)))} stroke={hazard.severity === 'low' ? '#f08a24' : '#e0302a'} strokeWidth={fill} strokeLinecap="butt" strokeDasharray={`${9 * px} ${4 * px}`} />)}
    </g>
  )
}

export function TripLayer({ path, k }: { path: Path; k: number }) {
  const d = useMemo(() => toSvg(path.pts), [path]), px = 1 / k, a = path.pts[0], b = path.pts[path.pts.length - 1]
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#0a3b2c" strokeOpacity=".7" strokeWidth={11 * px} /><path d={d} stroke="#ffcd1c" strokeWidth={5 * px} />
      <circle cx={a.x} cy={a.y} r={8 * px} fill="#fff" stroke="#ffcd1c" strokeWidth={4 * px} /><circle cx={b.x} cy={b.y} r={9 * px} fill="#ffcd1c" stroke="#fff" strokeWidth={3 * px} />
    </g>
  )
}

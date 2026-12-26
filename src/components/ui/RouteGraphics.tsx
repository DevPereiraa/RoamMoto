import { useId, useMemo, useRef, useState, type PointerEvent } from 'react'
import { useI18n } from '../../contexts/PreferencesContext'
import type { Leg } from '../../types'
import { boundsOf, buildPath, edges, streets, toMeters, toSvg, type Path } from '../../utils/network'
import { useElementSize } from '../../hooks/useElementSize'

const NETWORK = edges.map((e) => 'M' + e.pts.map((p) => `${p[0]} ${p[1]}`).join('L')).join('')
const STREETS = streets.map((s) => `M${s[0]} ${s[1]}L${s[2]} ${s[3]}`).join('')

/** Crop of the road network around a route. */
export function RouteThumb({ legs, className, ratio = 1, line = 'var(--accent)', road = '#ffffff2b', pad = 0.22 }: { legs: Leg[]; className?: string; ratio?: number; line?: string; road?: string; pad?: number }) {
  const { d, box, w, a, b } = useMemo(() => {
    const { pts } = buildPath(legs), o = boundsOf(pts)
    let bw = Math.max(160, o.x1 - o.x0) * (1 + pad * 2), bh = Math.max(160, o.y1 - o.y0) * (1 + pad * 2)
    if (bw / bh < ratio) bw = bh * ratio; else bh = bw / ratio
    return { d: toSvg(pts), box: `${(o.x0 + o.x1 - bw) / 2} ${(o.y0 + o.y1 - bh) / 2} ${bw} ${bh}`, w: bw / 100, a: pts[0], b: pts[pts.length - 1] }
  }, [legs, ratio, pad])
  return (
    <svg viewBox={box} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <path d={STREETS} stroke={road} strokeWidth={w * 0.8} fill="none" opacity=".7" />
      <path d={NETWORK} stroke={road} strokeWidth={w * 2} fill="none" />
      <path d={d} stroke={line} strokeWidth={w * 2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={a.x} cy={a.y} r={w * 3.4} fill="var(--accent-ink)" stroke={line} strokeWidth={w * 1.8} /><circle cx={b.x} cy={b.y} r={w * 4} fill={line} />
    </svg>
  )
}

/** Just the shape of a route, as on the station card. */
export function RouteSquiggle({ legs, className }: { legs: Leg[]; className?: string }) {
  const { d, box, w, a, b } = useMemo(() => {
    const { pts } = buildPath(legs), o = boundsOf(pts), bw = o.x1 - o.x0, bh = o.y1 - o.y0, size = Math.max(bw / 90, bh / 34, 0.4), m = size * 6
    return { d: toSvg(pts), box: `${o.x0 - m} ${o.y0 - m} ${bw + 2 * m} ${bh + 2 * m}`, w: size, a: pts[0], b: pts[pts.length - 1] }
  }, [legs])
  return <svg viewBox={box} className={className} aria-hidden><path d={d} fill="none" stroke="var(--accent)" strokeWidth={w * 2.2} strokeLinejoin="round" strokeLinecap="round" /><circle cx={a.x} cy={a.y} r={w * 2.6} fill="var(--accent)" /><circle cx={b.x} cy={b.y} r={w * 5} fill="var(--accent)" fillOpacity=".3" /><circle cx={b.x} cy={b.y} r={w * 2.6} fill="var(--accent)" /></svg>
}

interface ProfileProps { path: Path; progress?: number; marks?: { s: number; id: string }[]; height?: number; interactive?: boolean; onDark?: boolean }
/** Elevation along a route, sampled from the same terrain the map is painted from. */
export function ElevationProfile({ path, progress, marks = [], height = 84, interactive, onDark }: ProfileProps) {
  const id = useId().replace(/:/g, ''), i18n = useI18n()
  const [ref, { w }] = useElementSize<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const box = useRef<SVGSVGElement>(null)
  const g = useMemo(() => {
    const e = path.pts.map((p) => p.elev), lo = Math.min(...e), hi = Math.max(...e), span = Math.max(40, hi - lo)
    const X = (s: number) => (s / (path.length || 1)) * w, Y = (v: number) => height - 5 - ((v - lo) / span) * (height - 14)
    const line = path.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.s).toFixed(1)} ${Y(p.elev).toFixed(1)}`).join('')
    let climb = 0
    for (let i = 1; i < e.length; i++) climb += Math.max(0, e[i] - e[i - 1])
    const at = (s: number) => path.pts.reduce((m, p) => (Math.abs(p.s - s) < Math.abs(m.s - s) ? p : m), path.pts[0]).elev
    return { X, Y, line, lo, hi, climb, at }
  }, [path, w, height])
  const move = (ev: PointerEvent) => { const r = box.current!.getBoundingClientRect(); setHover(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)) * path.length) }
  const cursor = hover ?? progress
  const ink = onDark ? '#fff' : 'var(--ink)'
  return (
    <div>
      <div ref={ref} className="relative" style={{ height }}>
        {w > 0 && (
          <svg ref={box} width={w} height={height} className="block overflow-visible" role="img" aria-label={i18n.t('route.elevationAria', { low: g.lo, high: g.hi, climb: Math.round(g.climb) })} onPointerMove={interactive ? move : undefined} onPointerLeave={() => setHover(null)}>
            <defs>
              <linearGradient id={`${id}f`} x2="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity=".45" /><stop offset="1" stopColor="var(--accent)" stopOpacity=".04" /></linearGradient>
              <clipPath id={`${id}c`}><rect width={progress == null ? w : g.X(progress)} height={height} /></clipPath>
            </defs>
            <rect width={w} height={height} fill="transparent" />
            <path d={g.line} fill="none" stroke={ink} strokeOpacity={progress == null ? 0 : 0.4} strokeWidth="2" />
            <g clipPath={`url(#${id}c)`}><path d={`${g.line}V${height}H0Z`} fill={`url(#${id}f)`} /><path d={g.line} fill="none" stroke="var(--accent)" strokeWidth="2.500" strokeLinejoin="round" /></g>
            {marks.map((m) => <path key={m.id} transform={`translate(${g.X(m.s)} ${g.Y(g.at(m.s)) - 6})`} d="M0-8 5.500 1.500h-11Z" fill="#141414" stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" />)}
            {cursor != null && <><path d={`M${g.X(cursor)} 0V${height}`} stroke={ink} strokeOpacity=".35" /><circle cx={g.X(cursor)} cy={g.Y(g.at(cursor))} r="4.500" fill="var(--accent)" stroke="var(--accent-ink)" strokeWidth="2" /></>}
          </svg>
        )}
        {hover != null && <span className="tnum pointer-events-none absolute -top-8 rounded-full bg-black/85 px-2.5 py-1 text-[13px] whitespace-nowrap text-white" style={{ left: Math.min(Math.max(g.X(hover), 60), w - 60), transform: 'translateX(-50%)' }}>{i18n.distance(toMeters(hover))} · {i18n.n(g.at(hover))} m</span>}
      </div>
      {interactive && (
        <dl className="tnum mt-3 flex justify-between text-[14px]">
          {([['route.low', g.lo], ['route.high', g.hi], ['route.climb', Math.round(g.climb)]] as const).map(([k, v]) => <div key={k}><dt className="inline text-muted">{i18n.t(k)} </dt><dd className="inline font-semibold">{i18n.n(v)} m</dd></div>)}
        </dl>
      )}
    </div>
  )
}

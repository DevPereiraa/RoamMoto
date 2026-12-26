import raw from '../mocks/network.json'
import type { Hazard, Leg, RoadPos } from '../types'

export const WORLD = { w: 2400, h: 1800 }
export const METERS_PER_UNIT = 2.5

type P3 = [number, number, number]
export interface Edge { id: string; a: string; b: string; city: boolean; pts: P3[]; cum: number[]; length: number }
export interface PathPoint { x: number; y: number; elev: number; s: number }
export interface Path { pts: PathPoint[]; length: number }

export const nodes = raw.nodes as unknown as Record<string, [number, number]>
export const streets = raw.streets as number[][]

export const edges: Edge[] = (raw.edges as unknown as Omit<Edge, 'cum' | 'length'>[]).map((e) => {
  const cum = [0]
  for (let i = 1; i < e.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]))
  return { ...e, cum, length: cum[cum.length - 1] }
})
export const edgeById = new Map(edges.map((e) => [e.id, e]))
const adjacency = new Map<string, Edge[]>()
for (const e of edges) for (const n of [e.a, e.b]) adjacency.set(n, [...(adjacency.get(n) ?? []), e])

export const toMeters = (units: number) => units * METERS_PER_UNIT

function interpolate(e: Edge, d: number): P3 {
  const t = Math.min(e.length, Math.max(0, d))
  let i = 1
  while (i < e.cum.length - 1 && e.cum[i] < t) i++
  const f = (t - e.cum[i - 1]) / (e.cum[i] - e.cum[i - 1] || 1)
  const [p, q] = [e.pts[i - 1], e.pts[i]]
  return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]
}

export function locate(pos: RoadPos) {
  const [x, y, elev] = interpolate(edgeById.get(pos.edge)!, pos.d)
  return { x, y, elev }
}

export function nodeToRoad(nodeId: string): RoadPos {
  const e = adjacency.get(nodeId)![0]
  return { edge: e.id, d: e.a === nodeId ? 0 : e.length }
}

export function nodeElevation(nodeId: string) {
  return Math.round(locate(nodeToRoad(nodeId)).elev)
}

export const legLength = (l: Leg) => Math.abs(l.to - l.from)
export const legsLength = (legs: Leg[]) => legs.reduce((s, l) => s + legLength(l), 0)

export function buildPath(legs: Leg[]): Path {
  const pts: PathPoint[] = []
  let s = 0
  for (const l of legs) {
    const e = edgeById.get(l.edge)
    if (!e) continue
    const lo = Math.min(l.from, l.to), hi = Math.max(l.from, l.to)
    const inner = e.pts.map((p, i) => ({ p, d: e.cum[i] })).filter((q) => q.d > lo + 0.5 && q.d < hi - 0.5)
    const run = [{ p: interpolate(e, lo), d: lo }, ...inner, { p: interpolate(e, hi), d: hi }]
    if (l.from > l.to) run.reverse()
    for (const { p, d } of run) pts.push({ x: p[0], y: p[1], elev: p[2], s: s + Math.abs(d - l.from) })
    s += hi - lo
  }
  return { pts, length: s }
}

export function pointOnPath(path: Path, s: number) {
  const { pts } = path
  if (!pts.length) return { x: 0, y: 0, elev: 0, angle: 0 }
  let lo = 0, hi = pts.length - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].s <= s) lo = m; else hi = m }
  const p = pts[lo], q = pts[hi]
  const f = Math.min(1, Math.max(0, (s - p.s) / (q.s - p.s || 1)))
  // Heading uses a wider window so the marker does not twitch between samples.
  const a = pts[Math.max(0, lo - 1)], b = pts[Math.min(pts.length - 1, hi + 1)]
  return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, elev: p.elev + (q.elev - p.elev) * f, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90 }
}

export function slicePath(path: Path, from: number, to: number) {
  const a = pointOnPath(path, from), b = pointOnPath(path, to)
  return [a, ...path.pts.filter((p) => p.s > from && p.s < to), b]
}

export const toSvg = (pts: { x: number; y: number }[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('')

/** Cut a list of legs at distance s: what was travelled, and the road position reached. */
export function cutLegs(legs: Leg[], s: number): { done: Leg[]; pos: RoadPos } {
  const done: Leg[] = []
  let left = s
  for (const l of legs) {
    const len = legLength(l)
    if (left < len) {
      const at = l.from + Math.sign(l.to - l.from) * left
      if (left > 0.01) done.push({ ...l, to: at })
      return { done, pos: { edge: l.edge, d: at } }
    }
    done.push(l)
    left -= len
  }
  const last = legs[legs.length - 1]
  return { done, pos: { edge: last.edge, d: last.to } }
}

const BLOCK = 1e6
const within = (d: number, a: number, b: number) => d >= Math.min(a, b) && d <= Math.max(a, b)

/** Dijkstra from anywhere on the network to a node. Avoided hazards make a stretch close to impassable. */
export function findRoute(start: RoadPos, target: string, avoid: Hazard[] = []): { legs: Leg[]; blocked: boolean } {
  const penalty = (edge: string, a: number, b: number) => (avoid.some((h) => h.at.edge === edge && within(h.at.d, a, b)) ? BLOCK : 0)
  const e0 = edgeById.get(start.edge)!
  const dist = new Map<string, number>(), via = new Map<string, { prev: string | null; leg: Leg }>(), open = new Set<string>()
  const relax = (n: string, c: number, prev: string | null, leg: Leg) => {
    if (c < (dist.get(n) ?? Infinity)) { dist.set(n, c); via.set(n, { prev, leg }); open.add(n) }
  }
  relax(e0.a, start.d + penalty(e0.id, 0, start.d), null, { edge: e0.id, from: start.d, to: 0 })
  relax(e0.b, e0.length - start.d + penalty(e0.id, start.d, e0.length), null, { edge: e0.id, from: start.d, to: e0.length })
  while (open.size) {
    let cur = ''
    for (const n of open) if (!cur || dist.get(n)! < dist.get(cur)!) cur = n
    open.delete(cur)
    if (cur === target) break
    for (const e of adjacency.get(cur)!) {
      const fwd = e.a === cur
      relax(fwd ? e.b : e.a, dist.get(cur)! + e.length + penalty(e.id, 0, e.length), cur, { edge: e.id, from: fwd ? 0 : e.length, to: fwd ? e.length : 0 })
    }
  }
  const legs: Leg[] = []
  for (let n: string | null = target; n; ) { const v: { prev: string | null; leg: Leg } = via.get(n)!; legs.unshift(v.leg); n = v.prev }
  return { legs: legs.filter((l) => legLength(l) > 0.01), blocked: dist.get(target)! >= BLOCK }
}

/** Turn a list of adjacent node ids into legs. Used to author the seed trips. */
export function legsFromNodes(ids: string[]): Leg[] {
  return ids.slice(1).map((n, i) => {
    const e = adjacency.get(ids[i])!.find((q) => q.a === n || q.b === n)
    if (!e) throw new Error(`No road between ${ids[i]} and ${n}`)
    return e.a === ids[i] ? { edge: e.id, from: 0, to: e.length } : { edge: e.id, from: e.length, to: 0 }
  })
}

export function hazardsAlong(legs: Leg[], hazards: Hazard[]) {
  const out: { hazard: Hazard; s: number }[] = []
  let s = 0
  for (const l of legs) {
    for (const hazard of hazards) if (hazard.at.edge === l.edge && within(hazard.at.d, l.from, l.to)) out.push({ hazard, s: s + Math.abs(hazard.at.d - l.from) })
    s += legLength(l)
  }
  return out.sort((a, b) => a.s - b.s)
}

export function nearestRoad(x: number, y: number): RoadPos & { gap: number } {
  let best = { edge: edges[0].id, d: 0, gap: Infinity }
  for (const e of edges) for (let i = 1; i < e.pts.length; i++) {
    const [ax, ay] = e.pts[i - 1], [bx, by] = e.pts[i]
    const l2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2))
    const gap = Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))
    if (gap < best.gap) best = { edge: e.id, d: e.cum[i - 1] + t * (e.cum[i] - e.cum[i - 1]), gap }
  }
  return best
}

const RIDE_CITY = 520, RIDE_OPEN = 780, WALK = 92 // metres per minute
export const walkMinutes = (m: number) => Math.max(1, Math.round(m / WALK))
export function rideMinutes(legs: Leg[]) {
  return legs.reduce((t, l) => t + toMeters(legLength(l)) / (edgeById.get(l.edge)?.city ? RIDE_CITY : RIDE_OPEN), 0)
}

export function boundsOf(pts: { x: number; y: number }[]) {
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y)
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

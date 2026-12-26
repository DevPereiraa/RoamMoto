// Paints the RoamMoto world: eroded heightmap -> slope-aware roads -> day/night satellite plates.
// Output: public/terrain-{day,night}.webp, public/clouds.webp, src/mocks/network.json
import { writeFileSync } from 'node:fs'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import sharp from 'sharp'
import { WORLD, CITY, NODES, EDGES } from './network.mjs'

/* ---------- noise ---------- */
let seed = 20417
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
const P = new Uint8Array(512)
{
  const p = [...Array(256).keys()]
  for (let i = 255; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]] }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255]
}
const GX = new Float32Array(256), GY = new Float32Array(256)
for (let i = 0; i < 256; i++) { const a = (i / 256) * Math.PI * 2; GX[i] = Math.cos(a); GY[i] = Math.sin(a) }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10)
  const a = P[P[X] + Y], b = P[P[X + 1] + Y], c = P[P[X] + Y + 1], d = P[P[X + 1] + Y + 1]
  const n0 = GX[a] * xf + GY[a] * yf, n1 = GX[b] * (xf - 1) + GY[b] * yf
  const n2 = GX[c] * xf + GY[c] * (yf - 1), n3 = GX[d] * (xf - 1) + GY[d] * (yf - 1)
  const l = n0 + u * (n1 - n0)
  return (l + v * (n2 + u * (n3 - n2) - l)) * 1.5
}
const fbm = (x, y, o) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= 0.5 } return s }
const ridged = (x, y, o) => { let s = 0, a = 0.5, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(noise(x, y)); n = n * n * w; w = Math.min(1, n * 1.6); s += n * a; x = x * 2.07 + 5.3; y = y * 2.07 + 11.9; a *= 0.5 } return s }
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => a + (b - a) * t

/* ---------- geography ---------- */
const coastX = (y) => 345 + 70 * noise(3.1, y / 260) + 26 * noise(8.4, y / 74) + 60 * smooth(1350, 1800, y)
const ca = Math.cos(CITY.angle), sa = Math.sin(CITY.angle)
const toCity = (x, y) => { const dx = x - CITY.cx, dy = y - CITY.cy; return [dx * ca + dy * sa, -dx * sa + dy * ca] }
const cityMask = (x, y) => {
  const [u, v] = toCity(x, y)
  const d = Math.pow(Math.pow(Math.abs(u) / CITY.rx, 3) + Math.pow(Math.abs(v) / CITY.ry, 3), 1 / 3)
  return 1 - smooth(0.9, 1.12, d + 0.1 * noise(x / 90, y / 90))
}

/* ---------- heightmap + droplet erosion ---------- */
const W = 800, H = 600, C = WORLD.w / W, S = 4, OW = W * S, OH = H * S, U = C / S
const shared = (T, n) => new T(new SharedArrayBuffer(n * T.BYTES_PER_ELEMENT))
const mem = isMainThread
  ? { h: shared(Float32Array, W * H), cost: shared(Float32Array, W * H), roadD: shared(Float32Array, W * H).fill(99), slope: shared(Float32Array, W * H), hi: shared(Float32Array, OW * OH), rockM: shared(Float32Array, OW * OH), build: shared(Uint8Array, OW * OH), roofTone: shared(Float32Array, OW * OH), day: shared(Uint8Array, OW * OH * 3), night: shared(Uint8Array, OW * OH * 3) }
  : workerData.mem
const { h, cost, roadD, slope, hi, rockM, build, roofTone, day, night } = mem

const T0 = performance.now(), log = (m) => console.log(m, Math.round(performance.now() - T0) + 'ms')
if (isMainThread) {
const sharedH = h
{
const h = new Float32Array(W * H)
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = i * C, y = j * C
  const wx = x + 90 * fbm(x / 420, y / 420, 3), wy = y + 90 * fbm(x / 420 + 40, y / 420 + 7, 3)
  const land = smooth(-20, 330, x - coastX(y))
  const mount = smooth(560, 1250, x + 120 * noise(x / 300, y / 300) - 260 * smooth(700, 100, y))
  const r = ridged(wx / 430, wy / 430, 6)
  const crag = smooth(0.36, 0.95, r), small = smooth(0.52, 0.9, ridged(wx / 150 + 9, wy / 150, 5))
  let e = land * 0.1 + land * (0.12 + 0.88 * mount) * (0.1 * (fbm(x / 500, y / 500, 4) + 0.5) + 0.62 * crag * crag + 0.12 * crag + 0.1 * small * small)
  if (x < coastX(y)) e = -0.12 * smooth(0, 300, coastX(y) - x)
  h[j * W + i] = lerp(e, 0.075 + 0.02 * noise(x / 300, y / 300), cityMask(x, y))
}
for (let n = 0; n < 170000; n++) {
  let x = rnd() * (W - 3) + 1, y = rnd() * (H - 3) + 1, dx = 0, dy = 0, sp = 1, wa = 1, sed = 0
  for (let s = 0; s < 34; s++) {
    const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * W + i
    const a = h[k], b = h[k + 1], c = h[k + W], d = h[k + W + 1]
    const gx = (b - a) * (1 - v) + (d - c) * v, gy = (c - a) * (1 - u) + (d - b) * u
    const h0 = a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v
    dx = dx * 0.08 - gx * 0.92; dy = dy * 0.08 - gy * 0.92
    const l = Math.hypot(dx, dy); if (l < 1e-7) break
    dx /= l; dy /= l; x += dx; y += dy
    if (x < 1 || y < 1 || x >= W - 2 || y >= H - 2) break
    const i2 = x | 0, j2 = y | 0, u2 = x - i2, v2 = y - j2, k2 = j2 * W + i2
    const h1 = h[k2] * (1 - u2) * (1 - v2) + h[k2 + 1] * u2 * (1 - v2) + h[k2 + W] * (1 - u2) * v2 + h[k2 + W + 1] * u2 * v2
    const dh = h1 - h0, cap = Math.max(-dh, 0.0015) * sp * wa * 5
    let q
    if (dh > 0 || sed > cap) { q = dh > 0 ? Math.min(dh, sed) : (sed - cap) * 0.3; sed -= q }
    else { q = -Math.min((cap - sed) * 0.28, -dh); sed -= q }
    h[k] += q * (1 - u) * (1 - v); h[k + 1] += q * u * (1 - v); h[k + W] += q * (1 - u) * v; h[k + W + 1] += q * u * v
    sp = Math.min(3, Math.sqrt(Math.max(0, sp * sp - dh * 60))); wa *= 0.97
  }
}
sharedH.set(h)
}
log('eroded')
}
const at = (x, y) => { // world -> bilinear height
  const fx = clamp(x / C, 0, W - 1.001), fy = clamp(y / C, 0, H - 1.001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * W + i
  return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + W] * (1 - u) + h[k + W + 1] * u) * v
}

/* ---------- roads: least-cost paths over the slope field ---------- */
const streetDist = (x, y) => {
  const [u, v] = toCity(x, y)
  const du = Math.abs(((u % CITY.bx) + CITY.bx * 1.5) % CITY.bx - CITY.bx / 2), dv = Math.abs(((v % CITY.by) + CITY.by * 1.5) % CITY.by - CITY.by / 2)
  return Math.min(du, dv)
}
if (isMainThread) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = i * C, y = j * C, cm = cityMask(x, y)
  const off = x - coastX(y)
  cost[j * W + i] = 1 + (off < 22 ? 60 : off < 45 ? 3 : 0) + (cm > 0.5 && streetDist(x, y) > 3.2 ? 9 : 0) + 0.5 * (noise(x / 60, y / 60) + 0.5)
}
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]]
function route(a, b) {
  const lh = Float32Array.from(h), lc = Float32Array.from(cost)
  const s = Math.round(a[1] / C) * W + Math.round(a[0] / C), t = Math.round(b[1] / C) * W + Math.round(b[0] / C)
  const g = new Float32Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1)
  const tx = t % W, ty = (t / W) | 0, heap = [[0, s]]
  const up = (i) => { while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i, c = 2 * i + 1; if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (c + 1 < heap.length && heap[c + 1][0] < heap[m][0]) m = c + 1; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m } } return r }
  const closed = new Uint8Array(W * H)
  g[s] = 0
  while (heap.length) {
    const [, k] = pop(); if (k === t) break
    if (closed[k]) continue
    closed[k] = 1
    const i = k % W, j = (k / W) | 0
    for (const [di, dj] of NB) {
      const ni = i + di, nj = j + dj; if (ni < 2 || nj < 2 || ni >= W - 2 || nj >= H - 2) continue
      const n = nj * W + ni, d = Math.hypot(di, dj), sl = Math.abs(lh[n] - lh[k]) / d
      const c = g[k] + d * (lc[n] + sl * 210 + sl * sl * 9000)
      if (c < g[n]) { g[n] = c; from[n] = k; heap.push([c + Math.hypot(ni - tx, nj - ty), n]); up(heap.length - 1) }
    }
  }
  const pts = []; for (let k = t; k >= 0; k = from[k]) pts.push([(k % W) * C, ((k / W) | 0) * C])
  pts.reverse(); pts[0] = [...a]; pts[pts.length - 1] = [...b]
  return pts
}
function relax(p, n) { for (let r = 0; r < n; r++) p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q : [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4])); return p }
function resample(p, step) {
  let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
  const n = Math.max(2, Math.round(L / step)), out = [p[0]]; let acc = 0, i = 1
  for (let k = 1; k < n; k++) {
    const d = (L * k) / n; let seg
    while (acc + (seg = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])) < d) { acc += seg; i++ }
    const t = (d - acc) / seg; out.push([lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t)])
  }
  out.push(p[p.length - 1]); return out
}
const inCity = (n) => cityMask(...NODES[n]) > 0.6
const buildRoad = ([a, b]) => ({ a, b, city: inCity(a) && inCity(b), pts: resample(relax(route(NODES[a], NODES[b]), inCity(a) && inCity(b) ? 3 : 16), 7) })

if (!isMainThread) parentPort.on('message', ({ job, from, to, i }) => {
  if (job === 'route') return parentPort.postMessage({ i, road: buildRoad(EDGES[i]) })
  ;(job === 'sculpt' ? sculpt : paint)(from, to)
  parentPort.postMessage({})
})
/* ---------- painting (split in row bands across workers) ---------- */
const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
const hg = (i, j) => h[(j < 0 ? 0 : j >= H ? H - 1 : j) * W + (i < 0 ? 0 : i >= W ? W - 1 : i)]
const slopeAt = (i, j) => Math.hypot(hg(i + 1, j) - hg(i - 1, j), hg(i, j + 1) - hg(i, j - 1))
const samp = (A, x, y) => { const fx = clamp(x / C, 0, W - 1.001), fy = clamp(y / C, 0, H - 1.001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * W + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + W] * (1 - u) + A[k + W + 1] * u) * v }
// build: 0 none, 1 street, 2 roof, 3 park
const hash = (a, b, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s) }
function sculpt(from, to) { for (let j = from; j < to; j++) {
  const gy = j / S, y0 = Math.floor(gy), ty = gy - y0
  for (let i = 0; i < OW; i++) {
    const gx = i / S, x0 = Math.floor(gx), tx = gx - x0, k = j * OW + i, x = i * U, y = j * U
    let v = cub(cub(hg(x0 - 1, y0 - 1), hg(x0, y0 - 1), hg(x0 + 1, y0 - 1), hg(x0 + 2, y0 - 1), tx), cub(hg(x0 - 1, y0), hg(x0, y0), hg(x0 + 1, y0), hg(x0 + 2, y0), tx), cub(hg(x0 - 1, y0 + 1), hg(x0, y0 + 1), hg(x0 + 1, y0 + 1), hg(x0 + 2, y0 + 1), tx), cub(hg(x0 - 1, y0 + 2), hg(x0, y0 + 2), hg(x0 + 1, y0 + 2), hg(x0 + 2, y0 + 2), tx), ty)
    const cm = x > 380 && x < 1220 && y > 960 && y < 1720 ? cityMask(x, y) : 0
    if (v > 0) {
      const rd = smooth(5, 22, samp(roadD, x, y)), sl = samp(slope, x, y)
      const rk = smooth(0.006, 0.026, sl + 0.012 * noise(x / 45, y / 45)) * rd * (1 - cm); rockM[k] = rk
      const wx = x + 14 * noise(x / 30, y / 30), wy = y + 14 * noise(x / 30 + 9, y / 30)
      if (rk > 0.01) v += rk * (0.075 * (ridged(wx / 46, wy / 46, 5) - 0.45) + 0.016 * ridged(wx / 9, wy / 9, 2))
      v += rd * (1 - cm) * 0.0016 * noise(x / 5, y / 5)
      if (cm > 0.45) {
        const [u, w] = toCity(x, y), bi = Math.floor(u / CITY.bx), bj = Math.floor(w / CITY.by), lu = u - bi * CITY.bx, lw = w - bj * CITY.by, m = CITY.street / 2
        if (lu < m || lw < m || lu > CITY.bx - m || lw > CITY.by - m) build[k] = 1
        else if (hash(bi, bj) < 0.1) build[k] = 3
        else {
          const nx = 3 + ((hash(bi, bj, 1) * 2) | 0), ny = 2 + ((hash(bi, bj, 2) * 2) | 0), iu = ((lu - m) / (CITY.bx - 2 * m)) * nx, iw = ((lw - m) / (CITY.by - 2 * m)) * ny
          const a = iu | 0, b = iw | 0, fu = iu - a, fw = iw - b, q = hash(bi * 7 + a, bj * 7 + b, 3)
          if (q > 0.14 && fu > 0.07 && fw > 0.08 && fu < 0.9 && fw < 0.88 && !(q > 0.6 && fu > 0.55 && fw > 0.55)) { build[k] = 2; roofTone[k] = hash(bi * 7 + a, bj * 7 + b, 4); const ctr = 1 - clamp(Math.hypot(u, w) / 330); v += 0.006 + 0.014 * q * q + 0.045 * ctr * ctr * (q > 0.55 ? 1 : 0.3) }
          else build[k] = 1
        }
      }
    }
    hi[k] = v
  }
} }
// cast shadows: march toward a low north-west sun
const Z = 190 / U // height -> px
const sun = (() => { const v = [-0.74, -0.6, 0.62], l = Math.hypot(...v); return v.map((q) => q / l) })()
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const sl2 = Math.hypot(sun[0], sun[1]), sdx = sun[0] / sl2, sdy = sun[1] / sl2, rise = sun[2] / sl2
function paint(from, to) { for (let j = from; j < to; j++) for (let i = 0; i < OW; i++) {
  const k = j * OW + i, x = i * U, y = j * U, v = hi[k]
  const e = i < OW - 1 ? hi[k + 1] : v, w = i ? hi[k - 1] : v, n = j ? hi[k - OW] : v, s = j < OH - 1 ? hi[k + OW] : v
  let c, nc
  if (v <= 0.0005) {
    const d = clamp(-v / 0.11 + 0.35 * fbm(x / 170, y / 230, 4) * smooth(0.004, 0.05, -v)), wv = 0.5 + 0.5 * noise(x / 9 + 2 * noise(x / 40, y / 40), y / 5)
    c = mix([98, 118, 110], [27, 50, 58], smooth(0, 0.75, d)); c = c.map((q) => q * (0.93 + 0.1 * wv))
    const foam = smooth(0.022, 0, d + 0.012 * noise(x / 12, y / 12)); c = mix(c, [226, 220, 206], foam * 0.75)
    nc = [c[0] * 0.2 + 3, c[1] * 0.28 + 6, c[2] * 0.42 + 12]
  } else {
    const nx = -(e - w) * 0.5 * Z, ny = -(s - n) * 0.5 * Z, il = 1 / Math.sqrt(nx * nx + ny * ny + 1)
    let lit = Math.max(0, (nx * sun[0] + ny * sun[1] + sun[2]) * il), sh = 1
    for (let t = 1.5, st = 1; t < 74; t += st, st *= 1.09) {
      const a = (i + sdx * t) | 0, b = (j + sdy * t) | 0; if (a < 0 || b < 0 || a >= OW || b >= OH) break
      const dz = (hi[b * OW + a] - v) * Z - rise * t; if (dz > 0) { sh = Math.max(0, 1 - dz * 0.22); if (sh === 0) break }
    }
    const rk = rockM[k], tone = fbm(x / 160, y / 160, 3) + 0.5, sand = mix([150, 119, 95], [114, 85, 67], clamp(tone)), strata = 0.5 + 0.5 * Math.sin(v * 210 + 5 * noise(x / 50, y / 50))
    c = mix(sand, mix([150, 108, 82], [98, 69, 54], strata), rk)
    c = mix([204, 178, 140], c, smooth(0.0, 0.035, v)) // beach
    const b = build[k]; let glow = 0
    if (b) {
      const cm = smooth(0.45, 0.6, cityMask(x, y))
      const bc = b === 1 ? [112, 101, 92] : b === 3 ? mix([84, 82, 58], [62, 66, 46], noise(x / 6, y / 6) + 0.5) : mix([206, 186, 164], roofTone[k] > 0.62 ? [150, 92, 68] : [138, 126, 118], roofTone[k])
      c = mix(c, bc, cm); if (b === 1) glow = 0.32 * cm; if (b === 2 && hash(i >> 2, j >> 2, 9) > 0.93) glow = 1.1 * cm
    }
    if (!b && v > 0.02) { // shrubs: jittered dots, denser in the washes
      const g = 6.4, X = x * 0.83 + y * 0.56 + 7 * noise(x / 23, y / 23), Y = y * 0.83 - x * 0.56 + 7 * noise(x / 23 + 5, y / 23), a = Math.floor(X / g), q = Math.floor(Y / g), px = (a + 0.3 + 0.4 * hash(a, q, 5)) * g, py = (q + 0.3 + 0.4 * hash(a, q, 6)) * g, rr = 0.5 + 1.6 * hash(a, q, 7) ** 2
      const dens = clamp(0.42 + 0.9 * noise(x / 110, y / 110)) * (1 - rk * 0.75) * smooth(5, 11, samp(roadD, x, y))
      if (hash(a, q, 8) < dens) { const dd = Math.hypot(X - px, Y - py); if (dd < rr) c = mix([52, 48, 32], c, smooth(rr * 0.6, rr, dd)); else if (Math.hypot(X - px - 1.6, Y - py) < rr) sh *= 0.5 }
    }
    const rd = samp(roadD, x, y); if (rd < 7 && !b) c = mix(mix([168, 142, 118], c, 0.4), c, smooth(2, 7, rd))
    const gi = Math.min(W - 1, i / S | 0), gj = Math.min(H - 1, j / S | 0), ao = clamp(1 - ((hg(gi - 5, gj) + hg(gi + 5, gj) + hg(gi, gj - 5) + hg(gi, gj + 5)) / 4 - v) * 9, 0.55, 1.12)
    const L = lit * sh
    const amb = [0.27, 0.25, 0.27], key = [1.36, 1.2, 1.02]
    const base = c
    c = base.map((q, z) => q * (amb[z] * ao + key[z] * L) * 0.86)
    const grey = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; c = c.map((q) => lerp(grey, q, 0.8))
    nc = [base[0] * (0.1 + 0.36 * L) * ao, base[1] * (0.14 + 0.47 * L) * ao, base[2] * (0.24 + 0.78 * L) * ao]
    if (glow) { nc[0] += 150 * glow; nc[1] += 96 * glow; nc[2] += 44 * glow }
  }
  for (let z = 0; z < 3; z++) { const q = clamp(c[z] / 255, 0, 1.6); day[k * 3 + z] = 255 * clamp(q < 0.7 ? q : 0.7 + (q - 0.7) * 0.55); night[k * 3 + z] = clamp(nc[z], 0, 255) }
} }

/* ---------- orchestration ---------- */
if (isMainThread) {
const pool = Array.from({ length: 8 }, () => new Worker(new URL(import.meta.url), { workerData: { mem } }))
const run = (jobs) => { let n = 0; const out = []; return Promise.all(pool.map((w) => new Promise((done, fail) => {
  const step = (m) => { if (m?.road) out[m.i] = m.road; if (n < jobs.length) w.postMessage(jobs[n++]); else { w.off('message', step); w.off('error', fail); done() } }
  w.on('message', step); w.on('error', fail); step()
}))).then(() => out) }
const roads = await run(EDGES.map((_, i) => ({ job: 'route', i })))
log('routed')
const roadH = new Float32Array(W * H)
for (const r of roads) {
  let e = r.pts.map((p) => at(...p)); for (let n = 0; n < 14; n++) e = e.map((v, i) => (e[Math.max(0, i - 1)] + v + e[Math.min(e.length - 1, i + 1)]) / 3)
  r.elev = e
  const fine = r.pts.flatMap(([x, y], i) => i === r.pts.length - 1 ? [[x, y, e[i]]] : [0, 0.2, 0.4, 0.6, 0.8].map((t) => [lerp(x, r.pts[i + 1][0], t), lerp(y, r.pts[i + 1][1], t), lerp(e[i], e[i + 1], t)]))
  fine.forEach(([x, y, z]) => {
    const ci = Math.round(x / C), cj = Math.round(y / C)
    for (let dj = -7; dj <= 7; dj++) for (let di = -7; di <= 7; di++) {
      const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= W || b >= H) continue
      const d = Math.hypot(a * C - x, b * C - y); if (d < roadD[b * W + a]) { roadD[b * W + a] = d; roadH[b * W + a] = z }
    }
  })
}
for (let k = 0; k < W * H; k++) if (roadD[k] < 21) h[k] = lerp(roadH[k], h[k], smooth(3, 21, roadD[k]))
for (let n = 0; n < 3; n++) { const src = h.slice(); for (let k = W; k < W * H - W; k++) if (roadD[k] < 21) h[k] = (src[k] * 2 + src[k - 1] + src[k + 1] + src[k - W] + src[k + W]) / 6 }

/* ---------- export the network ---------- */
const streets = []
for (const [half, other, step, ax] of [[CITY.rx, CITY.ry, CITY.bx, 0], [CITY.ry, CITY.rx, CITY.by, 1]])
  for (let k = -Math.ceil(half / step) - 1; k <= Math.ceil(half / step) + 1; k++) {
    let run = null
    for (let s = -other * 1.2; s <= other * 1.2; s += 6) {
      const [u, v] = ax ? [s, k * step] : [k * step, s], x = CITY.cx + u * ca - v * sa, y = CITY.cy + u * sa + v * ca
      if (cityMask(x, y) > 0.45 && x > coastX(y) + 20) run = run ? [run[0], run[1], x, y] : [x, y, x, y]
      else if (run) { streets.push(run); run = null }
    }
    if (run) streets.push(run)
  }
const r1 = (v) => Math.round(v * 10) / 10
writeFileSync('src/mocks/network.json', JSON.stringify({
  nodes: NODES,
  edges: roads.map((r) => ({ id: `${r.a}-${r.b}`, a: r.a, b: r.b, city: r.city, pts: r.pts.map((p, i) => [r1(p[0]), r1(p[1]), Math.max(2, Math.round(r.elev[i] * 980))]) })),
  streets: streets.filter((s) => Math.hypot(s[2] - s[0], s[3] - s[1]) > 30).map((s) => s.map(Math.round)),
}))

for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) slope[j * W + i] = slopeAt(i, j)
const bands = Array.from({ length: OH / 100 }, (_, i) => ({ from: i * 100, to: i * 100 + 100 }))
await run(bands.map((b) => ({ job: 'sculpt', ...b })))
log('sculpted')
await run(bands.map((b) => ({ job: 'paint', ...b })))
log('painted')
pool.forEach((w) => w.terminate())
// clouds with soft alpha
const CW = 1200, CH = 900, cl = Buffer.alloc(CW * CH * 4)
for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
  const x = i * 2, y = j * 2, q = fbm(x / 520 + 0.6 * fbm(x / 300, y / 300, 3), y / 400 + 0.6 * fbm(x / 300 + 30, y / 300, 3), 7)
  const a = smooth(0.07, 0.5, q + 0.1 * noise(x / 900 + 3, y / 700)), k = (j * CW + i) * 4
  cl[k] = 236; cl[k + 1] = 222; cl[k + 2] = 210; cl[k + 3] = 235 * a
}
const raw = { raw: { width: OW, height: OH, channels: 3 } }
await Promise.all([
  sharp(Buffer.from(day.buffer), raw).webp({ quality: 74, effort: 4 }).toFile('public/terrain-day.webp'),
  sharp(Buffer.from(night.buffer), raw).webp({ quality: 72, effort: 4 }).toFile('public/terrain-night.webp'),
  sharp(cl, { raw: { width: CW, height: CH, channels: 4 } }).blur(1.2).webp({ quality: 60, alphaQuality: 70 }).toFile('public/clouds.webp'),
])
log('done')
}

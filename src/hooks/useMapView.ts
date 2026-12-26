import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { WORLD } from '../utils/network'
import { useElementSize } from './useElementSize'

export interface View { cx: number; cy: number; k: number; b: number }
const MAX_K = 3.2
const rad = (d: number) => (d * Math.PI) / 180

/** Pan, zoom and rotate state for the world map, always clamped so the terrain fills the frame. */
export function useMapView(initial: View) {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const [view, setView] = useState(initial)
  const dims = useRef(size)
  dims.current = size
  const target = useRef(initial), anim = useRef(0)

  const clamp = useCallback((v: View): View => {
    const { w, h } = dims.current
    if (!w) return v
    const c = Math.abs(Math.cos(rad(v.b))), s = Math.abs(Math.sin(rad(v.b)))
    const bw = w * c + h * s, bh = w * s + h * c
    const k = Math.min(MAX_K, Math.max(v.k, bw / WORLD.w, bh / WORLD.h))
    const mx = bw / 2 / k, my = bh / 2 / k
    return { b: v.b, k, cx: Math.min(WORLD.w - mx, Math.max(mx, v.cx)), cy: Math.min(WORLD.h - my, Math.max(my, v.cy)) }
  }, [])
  const jump = useCallback((v: View) => { cancelAnimationFrame(anim.current); const c = clamp(v); target.current = c; setView(c) }, [clamp])
  const fly = useCallback((p: Partial<View>, ms = 650) => {
    cancelAnimationFrame(anim.current)
    const from = target.current, to = clamp({ ...from, ...p }), t0 = performance.now()
    const turn = ((to.b - from.b + 540) % 360) - 180
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 1
    const step = (t: number) => {
      const q = Math.min(1, (t - t0) / ms), e = 1 - (1 - q) ** 3
      const v = clamp({ cx: from.cx + (to.cx - from.cx) * e, cy: from.cy + (to.cy - from.cy) * e, k: from.k * (to.k / from.k) ** e, b: from.b + turn * e })
      target.current = v
      setView(v)
      if (q < 1) anim.current = requestAnimationFrame(step)
    }
    anim.current = requestAnimationFrame(step)
  }, [clamp])
  useEffect(() => { jump(target.current) }, [size, jump])
  useEffect(() => () => cancelAnimationFrame(anim.current), [])

  const unproject = useCallback((x: number, y: number, v = target.current) => {
    const { w, h } = dims.current, c = Math.cos(rad(-v.b)), s = Math.sin(rad(-v.b)), dx = (x - w / 2) / v.k, dy = (y - h / 2) / v.k
    return { x: v.cx + dx * c - dy * s, y: v.cy + dx * s + dy * c }
  }, [])
  const project = useMemo(() => {
    const c = Math.cos(rad(view.b)), s = Math.sin(rad(view.b))
    return (p: { x: number; y: number }) => { const dx = (p.x - view.cx) * view.k, dy = (p.y - view.cy) * view.k; return { x: size.w / 2 + dx * c - dy * s, y: size.h / 2 + dx * s + dy * c } }
  }, [view, size])
  const zoomAt = useCallback((f: number, x?: number, y?: number) => {
    const { w, h } = dims.current, v = target.current, px = x ?? w / 2, py = y ?? h / 2, p = unproject(px, py), k = clamp({ ...v, k: v.k * f }).k, r = v.k / k
    return { ...v, k, cx: p.x + (v.cx - p.x) * r, cy: p.y + (v.cy - p.y) * r }
  }, [clamp, unproject])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('[data-scrollable]')) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      jump(zoomAt(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0018), e.clientX - r.left, e.clientY - r.top))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [ref, jump, zoomAt])

  const pointers = useRef(new Map<number, { x: number; y: number }>()), moved = useRef(0)
  const gestures = {
    onPointerDown: (e: RPointerEvent) => {
      if (e.button) return
      cancelAnimationFrame(anim.current)
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.current.size === 1) moved.current = 0
    },
    onPointerMove: (e: RPointerEvent) => {
      const prev = pointers.current.get(e.pointerId)
      if (!prev) return
      const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1]
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y
      moved.current += Math.hypot(dx, dy)
      const share = other ? 0.5 : 1, o = unproject(0, 0), p = unproject(dx * share, dy * share)
      jump({ ...target.current, cx: target.current.cx - (p.x - o.x), cy: target.current.cy - (p.y - o.y) })
      if (other) {
        const r = ref.current!.getBoundingClientRect(), f = Math.hypot(e.clientX - other.x, e.clientY - other.y) / (Math.hypot(prev.x - other.x, prev.y - other.y) || 1)
        jump(zoomAt(f, (e.clientX + other.x) / 2 - r.left, (e.clientY + other.y) / 2 - r.top))
      }
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    },
    onPointerUp: (e: RPointerEvent) => { pointers.current.delete(e.pointerId) },
    onPointerCancel: (e: RPointerEvent) => { pointers.current.delete(e.pointerId) },
  }
  return { ref, size, view, target, project, unproject, fly, jump, zoomBy: (f: number) => fly(zoomAt(f), 260), gestures, wasDrag: () => moved.current > 6 }
}

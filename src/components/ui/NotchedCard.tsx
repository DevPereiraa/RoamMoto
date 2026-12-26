import clsx from 'clsx'
import type { CSSProperties, ReactNode } from 'react'
import { useElementSize } from '../../hooks/useElementSize'

/** Rounded rectangle with one soft dip, sized to cradle a 44px round button. */
function notchPath(w: number, h: number, side: 'top' | 'bottom', r = 30) {
  const c = w / 2, d = 20, a = 66, k = r * 0.45
  const top = side === 'top' ? `H${c - a}C${c - a + 28} 0 ${c - 26} ${d} ${c} ${d}S${c + a - 28} 0 ${c + a} 0` : ''
  const bottom = side === 'bottom' ? `H${c + a}C${c + a - 28} ${h} ${c + 26} ${h - d} ${c} ${h - d}S${c - a + 28} ${h} ${c - a} ${h}` : ''
  return `M${r} 0${top}H${w - r}C${w - k} 0 ${w} ${k} ${w} ${r}V${h - r}C${w} ${h - k} ${w - k} ${h} ${w - r} ${h}${bottom}H${r}C${k} ${h} 0 ${h - k} 0 ${h - r}V${r}C0 ${k} ${k} 0 ${r} 0Z`
}

interface Props { side: 'top' | 'bottom'; tone?: 'surface' | 'glass'; button: ReactNode; className?: string; style?: CSSProperties; children: ReactNode; label?: string }
export function NotchedCard({ side, tone = 'surface', button, className, style, children, label }: Props) {
  const [ref, { w, h }] = useElementSize<HTMLDivElement>()
  const d = w ? notchPath(w, h, side) : ''
  return (
    <section aria-label={label} className={clsx(!className?.includes('absolute') && 'relative', className)} style={style}>
      <div ref={ref} className={clsx('relative', tone === 'glass' ? 'glass' : 'bg-surface text-ink')} style={{ clipPath: d ? `path("${d}")` : undefined }}>
        {children}
        {tone === 'glass' && d && <svg aria-hidden className="pointer-events-none absolute inset-0 size-full"><path d={d} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="2" /></svg>}
      </div>
      <div className={clsx('absolute left-1/2 -translate-x-1/2', side === 'top' ? '-top-[35px]' : '-bottom-[37px]')}>{button}</div>
    </section>
  )
}

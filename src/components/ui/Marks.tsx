import { Droplets, Mountain, PawPrint, Redo2, Shovel, Tornado, Waves, Wind, type LucideIcon } from 'lucide-react'
import type { SVGProps } from 'react'
import type { HazardKind } from '../../types'

/** Loose stones, drawn here because no icon set has a good one. */
const Gravel = (p: SVGProps<SVGSVGElement> & { size?: number | string }) => {
  const { size = 24, ...rest } = p
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" {...rest}><path d="m4 19 2-5 5-1 2 4-3 3ZM14 19l1-4 4-1 2 3-2 3ZM9 9l2-4 4 0 1 4-3 2Z" /></svg>
}
export const hazardIcons: Record<HazardKind, LucideIcon | typeof Gravel> = { rockfall: Mountain, oil: Droplets, gravel: Gravel, roadwork: Shovel, curve: Redo2, flood: Waves, animals: PawPrint, wind: Wind, sand: Tornado }

/** Diamond warning sign with the hazard glyph. Roadwork uses the orange of temporary signs. */
export function HazardSign({ kind, size = 44 }: { kind: HazardKind; size?: number }) {
  const Icon = hazardIcons[kind] as LucideIcon
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full drop-shadow-[0_2px_3px_#0004]"><rect x="8.500" y="8.500" width="31" height="31" rx="5" transform="rotate(45 24 24)" fill={kind === 'roadwork' ? '#ff9a2e' : '#ffcd1c'} stroke="#1a1603" strokeWidth="1" /><rect x="11.200" y="11.200" width="25.600" height="25.600" rx="3" transform="rotate(45 24 24)" fill="none" stroke="#1a1603" strokeWidth="1.800" /></svg>
      <Icon size={size * 0.42} strokeWidth={2.4} color="#1a1603" className="relative" />
    </span>
  )
}

/** Side view of a motorcycle, bold enough to read at sign size. */
export function MotoGlyph({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="5" cy="16.500" r="3.500" /><circle cx="19" cy="16.500" r="3.500" /><path d="M3.500 9.500H9l2.500 2.500h4l-1.500-5h3M5 16.500l4-4.500M15.500 12l3.500 4.500M10 16.500h3.500l2-4.500" /></svg>
}

/** Route-marker shield with a road running to the horizon. */
export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="38" height="42" viewBox="0 0 38 42" aria-hidden><path d="M19 1.500c5 3.500 10 4 15 3 3.500 10 3 27-15 36C1 31.500.500 14.500 4 4.500c5 1 10 .500 15-3Z" fill="#ffcd1c" /><path d="M16.500 11h5l5.500 21.500c-2.300 2.300-5 4.200-8 5.700-3-1.500-5.700-3.400-8-5.700Z" fill="#0b1f18" /><path d="M19 14v4M19 22v5M19 31v4" stroke="#ffcd1c" strokeWidth="2" /></svg>
      {!compact && <span className="font-sign text-[27px] leading-none font-semibold">Roam<span className="font-medium">Moto</span></span>}
    </span>
  )
}

/** The rider: a full-face helmet. */
export function RiderAvatar({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden className="rounded-full">
      <rect width="44" height="44" fill="#f3f1ec" /><path d="M5 46c1-9 8-12 17-12s16 3 17 12Z" fill="#2c2f33" />
      <path d="M10 23C10 13 15 8 22 8s12 5 12 15v7c0 4-4 7-12 7s-12-3-12-7Z" fill="#ffcd1c" /><path d="M22 8c7 0 12 5 12 15v7c0 4-4 7-12 7Z" fill="#000" fillOpacity=".12" />
      <path d="M11 21c3-3 19-3 22 0l-1 7c-4 2-16 2-20 0Z" fill="#17191b" /><path d="M14 22c3-1.500 8-1.700 12-1l-3 6c-3 0-6-.2-8-.8Z" fill="#fff" fillOpacity=".3" /><path d="M18 33h8" stroke="#17191b" strokeWidth="1.600" strokeLinecap="round" /><path d="M20 8.200h4V17h-4Z" fill="#fff" fillOpacity=".65" />
    </svg>
  )
}

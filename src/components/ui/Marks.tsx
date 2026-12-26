import { Droplets, Mountain, PawPrint, Redo2, Shovel, Tornado, Waves, Wind, type LucideIcon } from 'lucide-react'
import type { SVGProps } from 'react'
import type { HazardKind } from '../../types'

/** Loose stones, drawn here because no icon set has a good one. */
const Gravel = (p: SVGProps<SVGSVGElement> & { size?: number | string }) => {
  const { size = 24, ...rest } = p
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" {...rest}><path d="m4 19 2-5 5-1 2 4-3 3ZM14 19l1-4 4-1 2 3-2 3ZM9 9l2-4 4 0 1 4-3 2Z" /></svg>
}
export const hazardIcons: Record<HazardKind, LucideIcon | typeof Gravel> = { rockfall: Mountain, oil: Droplets, gravel: Gravel, roadwork: Shovel, curve: Redo2, flood: Waves, animals: PawPrint, wind: Wind, sand: Tornado }

/** Warning triangle with the hazard glyph inside. */
export function HazardSign({ kind, size = 44 }: { kind: HazardKind; size?: number }) {
  const Icon = hazardIcons[kind] as LucideIcon
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size * 0.92 }} aria-hidden>
      <svg viewBox="0 0 48 44" className="absolute inset-0 size-full"><path d="M24 3.500 44.500 39a1.500 1.500 0 0 1-1.300 2.200H4.800A1.500 1.500 0 0 1 3.500 39Z" fill="#fff" stroke="#fff" strokeWidth="7" strokeLinejoin="round" /><path d="M24 5.500 42.500 38.200H5.500Z" fill="#fff" stroke="#141414" strokeWidth="4.500" strokeLinejoin="round" /></svg>
      <Icon size={size * 0.38} strokeWidth={2.4} color="#1b1b1a" className="relative" style={{ marginTop: size * 0.26 }} />
    </span>
  )
}

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden><path d="M16 2.500 28 28.500 16 22.500 4 28.500Z" fill="currentColor" fillOpacity=".55" /><path d="M16 2.500v20l12 6Z" fill="currentColor" /></svg>
      {!compact && <span className="text-[27px] leading-none font-medium tracking-[-.02em]">Roam<span className="font-light opacity-80">Moto</span></span>}
    </span>
  )
}

/** The rider: a full-face helmet. */
export function RiderAvatar({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden className="rounded-full">
      <rect width="44" height="44" fill="#f0f0f0" /><path d="M5 46c1-9 8-12 17-12s16 3 17 12Z" fill="#2e2e2e" />
      <path d="M10 23C10 13 15 8 22 8s12 5 12 15v7c0 4-4 7-12 7s-12-3-12-7Z" fill="#8c8c8c" /><path d="M22 8c7 0 12 5 12 15v7c0 4-4 7-12 7Z" fill="#000" fillOpacity=".12" />
      <path d="M11 21c3-3 19-3 22 0l-1 7c-4 2-16 2-20 0Z" fill="#161616" /><path d="M14 22c3-1.500 8-1.700 12-1l-3 6c-3 0-6-.2-8-.8Z" fill="#fff" fillOpacity=".3" /><path d="M18 33h8" stroke="#161616" strokeWidth="1.600" strokeLinecap="round" /><path d="M20 8.200h4V17h-4Z" fill="#fff" fillOpacity=".65" />
    </svg>
  )
}

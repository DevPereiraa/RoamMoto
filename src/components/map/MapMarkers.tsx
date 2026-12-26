import clsx from 'clsx'
import { memo } from 'react'
import { useI18n } from '../../contexts/PreferencesContext'
import type { Hazard, StationInfo } from '../../types'
import { HazardSign, MotoGlyph } from '../ui/Marks'

const at = (x: number, y: number, dy = '-50%') => ({ transform: `translate(${x}px,${y}px) translate(-50%,${dy})` })

/** Station marker: a small green road sign on a post, with the number of motos ready. */
export const StationPin = memo(function StationPin({ station, x, y, selected, small, onSelect }: { station: StationInfo; x: number; y: number; selected: boolean; small: boolean; onSelect: (id: string) => void }) {
  const { t } = useI18n()
  return (
    <button type="button" onClick={() => onSelect(station.id)} aria-pressed={selected} aria-label={`${station.name}, ${t('station.motosCount', { count: station.available })}, ${t('station.spotsCount', { count: station.spots })}`}
      className={clsx('group absolute top-0 left-0 flex min-w-11 flex-col items-center pt-2', selected ? 'z-10' : 'hover:z-10')} style={at(x, y, '-100%')}>
      <span className={clsx('figure flex items-center rounded-lg border-2 leading-none shadow-[0_3px_10px_#0004] transition group-hover:-translate-y-0.5', small ? 'h-7 gap-1 px-1.5 text-[16px]' : 'h-9 gap-1.5 px-2 text-[20px]', selected ? 'border-[#1a1603] bg-[#ffcd1c] text-[#1a1603]' : station.available ? 'border-white bg-[#0a5a41] text-white' : 'border-white bg-[#5d6b64] text-white')}><MotoGlyph size={small ? 17 : 21} />{station.available}</span>
      <i aria-hidden className={clsx('h-2.5 w-[3px]', selected ? 'bg-[#1a1603]' : 'bg-white shadow-[0_0_0_1px_#0a3b2c]')} />
      {!selected && <span className="pointer-events-none absolute top-full z-10 mt-1 rounded-md bg-ink px-2 py-0.5 text-[13px] whitespace-nowrap text-surface opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">{station.name}</span>}
    </button>
  )
})

export function HazardPin({ hazard, x, y, selected, onRoute, onSelect }: { hazard: Hazard; x: number; y: number; selected: boolean; onRoute: boolean; onSelect: (id: string) => void }) {
  const { t } = useI18n()
  return (
    <button type="button" onClick={() => onSelect(hazard.id)} aria-pressed={selected} aria-label={`${t(`hazard.${hazard.kind}`)}, ${t(`severity.${hazard.severity}`)}`} className={clsx('absolute top-0 left-0 grid size-11 place-items-center', selected && 'z-10')} style={at(x, y)}>
      {onRoute && hazard.severity === 'high' && <span className="absolute inset-1.5 rotate-45 rounded-md border-2 border-[#e0302a] [animation:ping-ring_2s_ease-out_infinite]" />}
      <span className={clsx('transition hover:scale-110', selected && 'scale-110')}><HazardSign kind={hazard.kind} size={selected || onRoute ? 44 : 32} /></span>
    </button>
  )
}

/** The rider: a dark disc with a beak that points along the road. */
export function RiderMarker({ x, y, angle, moving }: { x: number; y: number; angle: number; moving: boolean }) {
  const { t } = useI18n()
  return (
    <div role="img" aria-label={t('map.you')} className="pointer-events-none absolute top-0 left-0 z-10" style={at(x, y)}>
      <svg width="76" height="76" viewBox="-38 -38 76 76" style={{ transform: `rotate(${angle}deg)` }}>
        {moving && <circle r="33" fill="#ffcd1c" fillOpacity=".35" />}
        <path d="M0-32 11-17A20 20 0 1 1-11-17Z" fill="#0b1f18" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        <path d="M-7 5 0-10 7 5 0 1Z" fill="#ffcd1c" stroke="#ffcd1c" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

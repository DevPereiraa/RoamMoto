import clsx from 'clsx'
import { Motorbike } from 'lucide-react'
import { memo } from 'react'
import { useI18n } from '../../contexts/PreferencesContext'
import type { Hazard, StationInfo } from '../../types'
import { HazardSign } from '../ui/Marks'

const at = (x: number, y: number) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%)` })

export const StationPin = memo(function StationPin({ station, x, y, selected, small, onSelect }: { station: StationInfo; x: number; y: number; selected: boolean; small: boolean; onSelect: (id: string) => void }) {
  const { t } = useI18n()
  return (
    <button type="button" onClick={() => onSelect(station.id)} aria-pressed={selected} aria-label={`${station.name}, ${t('station.motosCount', { count: station.available })}, ${t('station.spotsCount', { count: station.spots })}`}
      className={clsx('group absolute top-0 left-0 grid size-11 place-items-center rounded-full', selected ? 'z-10' : 'hover:z-10')} style={at(x, y)}>
      <span className={clsx('grid place-items-center rounded-full transition-all duration-200', selected ? 'size-11 bg-white text-black shadow-[0_6px_18px_#0006]' : clsx('glass glass-ring group-hover:brightness-125', small ? 'size-9' : 'size-11'))}><Motorbike size={selected || !small ? 21 : 18} strokeWidth={1.7} /></span>
      <span className={clsx('tnum absolute top-0 right-0 grid h-5 min-w-5 translate-x-1/4 -translate-y-1/4 place-items-center rounded-full px-1 text-[12.500px] font-bold', selected ? 'bg-black text-white shadow-[0_0_0_1.5px_#fff]' : station.available ? 'bg-white text-black' : 'bg-[#3a3a3a] text-white')}>{station.available}</span>
      {!selected && <span className="pointer-events-none absolute top-[calc(100%+2px)] rounded-full bg-black/80 px-2.5 py-1 text-[13px] whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">{station.name}</span>}
    </button>
  )
})

export function HazardPin({ hazard, x, y, selected, onRoute, onSelect }: { hazard: Hazard; x: number; y: number; selected: boolean; onRoute: boolean; onSelect: (id: string) => void }) {
  const { t } = useI18n()
  return (
    <button type="button" onClick={() => onSelect(hazard.id)} aria-pressed={selected} aria-label={`${t(`hazard.${hazard.kind}`)}, ${t(`severity.${hazard.severity}`)}`} className={clsx('absolute top-0 left-0 grid size-11 place-items-center rounded-full', selected && 'z-10')} style={at(x, y)}>
      {onRoute && hazard.severity === 'high' && <span className="absolute inset-1 rounded-full border-2 border-white [animation:ping-ring_2s_ease-out_infinite]" />}
      <span className={clsx('grid place-items-center rounded-full transition', selected || onRoute ? 'glass glass-ring size-11' : 'size-8 hover:scale-115')}><HazardSign kind={hazard.kind} size={selected || onRoute ? 27 : 24} /></span>
    </button>
  )
}

export function RiderMarker({ x, y, angle, moving }: { x: number; y: number; angle: number; moving: boolean }) {
  const { t } = useI18n()
  return (
    <div role="img" aria-label={t('map.you')} className="pointer-events-none absolute top-0 left-0 z-10" style={at(x, y)}>
      <svg width="104" height="104" viewBox="-52 -52 104 104" style={{ transform: `rotate(${angle}deg)` }}>
        <defs><linearGradient id="fan" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#fff" stopOpacity=".55" /></linearGradient></defs>
        <path d="M0 8-42-26C-20-50 20-50 42-26Z" fill="url(#fan)" stroke="#ffffff59" strokeWidth="1" strokeLinejoin="round" />
        {moving && <circle r="16" fill="#fff" fillOpacity=".3" />}
        <path d="M0-19 14 14Q0 5-14 14Z" fill="#fff" stroke="#141414" strokeWidth="2.400" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

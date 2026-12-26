import clsx from 'clsx'
import { ArrowRight } from 'lucide-react'
import { useI18n } from '../../contexts/PreferencesContext'
import { stationById } from '../../mocks/stations'
import type { Trip } from '../../types'
import { RouteThumb } from '../ui/RouteGraphics'

/** One line of the logbook: date block, route, numbers and the shape of the ride. */
export function JourneyCard({ trip, active, label, onClick }: { trip: Trip; active?: boolean; label?: string; onClick: () => void }) {
  const i18n = useI18n(), { t } = i18n
  const from = stationById.get(trip.fromId)!.name, to = stationById.get(trip.toId)!.name
  const [a, b] = i18n.day(trip.startedAt).replace(' de ', ' ').split(' '), [num, month] = /^\d/.test(a) ? [a, b] : [b, a]
  return (
    <button type="button" onClick={onClick} aria-pressed={active} aria-label={`${label ? `${label}. ` : ''}${t('trip.openAria', { from, to, date: i18n.day(trip.startedAt) })}`} className={clsx('group flex h-[58px] w-full items-center gap-3 rounded-xl pr-1.5 pl-3 text-left transition', active ? 'bg-amber text-amber-ink' : 'hover:bg-raised')}>
      <span className="figure w-8 shrink-0 text-center"><span className="block text-[23px] leading-[.95]">{num}</span><span className="block text-[13px] leading-none">{month}</span></span>
      <span className="min-w-0 flex-1 border-l border-current/20 pl-3">
        <span className="flex items-center gap-1.5 text-[15px] leading-tight font-semibold"><span className="truncate">{from}</span><ArrowRight size={14} className="shrink-0" /><span className="truncate">{to}</span></span>
        <span className={clsx('tnum block truncate text-[13.500px]', !active && 'text-muted')}>{label && `${label} · `}{i18n.distance(trip.distanceM)} · {i18n.minutes(trip.durationMin)}</span>
      </span>
      <RouteThumb legs={trip.legs} className="size-[46px] shrink-0 rounded-lg bg-plate" />
    </button>
  )
}

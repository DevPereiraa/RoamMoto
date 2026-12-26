import { Motorbike } from 'lucide-react'
import { useI18n } from '../../contexts/PreferencesContext'
import { stationById } from '../../mocks/stations'
import type { Trip } from '../../types'
import { RouteThumb } from '../ui/RouteGraphics'

export function JourneyCard({ trip, active, onClick }: { trip: Trip; active?: boolean; onClick: () => void }) {
  const i18n = useI18n(), { t } = i18n
  const from = stationById.get(trip.fromId)!.name, to = stationById.get(trip.toId)!.name
  const end = new Date(+new Date(trip.startedAt) + trip.durationMin * 60000).toISOString()
  return (
    <button type="button" onClick={onClick} aria-pressed={active} aria-label={t('trip.openAria', { from, to, date: i18n.day(trip.startedAt) })} className={`group flex h-28 w-full overflow-hidden rounded-[28px] bg-plate text-left text-white transition hover:brightness-125 ${active ? 'shadow-[inset_0_0_0_2px_var(--accent)]' : 'dark:shadow-[inset_0_0_0_1px_#ffffff1c]'}`}>
      <span className="relative w-[27%] shrink-0 overflow-hidden"><RouteThumb legs={trip.legs} className="absolute inset-0 size-full opacity-80 transition group-hover:scale-105" /><span className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" /><span className="tnum absolute top-4 left-5 text-[16px]">{i18n.day(trip.startedAt)}</span></span>
      <span className="tnum flex min-w-0 flex-1 flex-col justify-between py-3.5 pr-5 pl-4 text-[14px]">
        <span className="flex justify-between"><span className="text-plate-muted">{i18n.time(trip.startedAt)}</span><span>{i18n.minutes(trip.durationMin)}</span><span className="text-plate-muted">{i18n.time(end)}</span></span>
        <span className="flex items-center gap-2" aria-hidden><i className="size-2.5 rounded-full bg-accent" /><i className="h-px flex-1 bg-accent" /><Motorbike size={18} strokeWidth={1.6} /><i className="h-px flex-1 bg-accent" /><i className="size-2.5 rounded-full bg-accent" /></span>
        <span className="flex items-center justify-between gap-2"><span className="min-w-0 flex-1 truncate">{from}</span><span className="rounded-full bg-plate-pill px-2.5 py-0.5">{i18n.distance(trip.distanceM)}</span><span className="min-w-0 flex-1 truncate text-right">{to}</span></span>
      </span>
    </button>
  )
}

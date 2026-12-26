import clsx from 'clsx'
import { Navigation, Star, X } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { closest, useNavigation, useStationDistances } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import type { StationInfo } from '../../types'
import { buildPath } from '../../utils/network'
import { rangeKm } from '../../utils/stations'
import { StationPill } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { MotoPhoto } from '../ui/MotoPhoto'
import { ElevationProfile } from '../ui/RouteGraphics'

/** Station sheet: a road sign on top, the motos parked there below. `compact` is the phone version. */
export function StationCard({ station, compact, className }: { station: StationInfo; compact?: boolean; className?: string }) {
  const i18n = useI18n(), { t } = i18n, ui = useUI(), data = useData(), nav = useNavigation(), toast = useToast()
  const trip = useStationDistances().get(station.id)!
  const motos = data.motos.filter((m) => m.stationId === station.id)
  const isDest = nav.journey?.destId === station.id, here = trip.meters < 15, fav = data.favorites.includes(station.id)

  const goNearest = () => {
    const best = closest(nav.position, data.allStations.filter((s) => s.available > 0 && s.id !== station.id))
    if (!best) return toast('toast.noMotos', undefined, 'warn')
    ui.selectStation(best.id)
    ui.focusOn({ x: best.x, y: best.y })
  }

  return (
    <section aria-label={station.name} className={clsx('flex min-h-0 animate-fade flex-col rounded-2xl bg-surface text-ink', className)}>
      <div className="road-sign relative shrink-0 px-5 pt-4 pb-4">
        <p className="tnum text-[14px] text-white/85">#{String(station.code).padStart(2, '0')} · {t(`zone.${station.zone}`)}</p>
        <h2 className="pr-9 text-[25px] leading-[1.05]">{station.name}</h2>
        <p className="figure mt-1 text-[19px]">{here ? t('station.here') : `${i18n.distance(trip.meters)} · ${i18n.minutes(nav.riding ? trip.ride : trip.walk)}`}</p>
        <button type="button" aria-label={t('action.close')} onClick={() => ui.selectStation(null)} className="absolute top-2 right-2 grid size-10 place-items-center rounded-xl hover:bg-white/15"><X size={19} /></button>
      </div>
      <div className={clsx('flex min-h-0 flex-1 flex-col px-4 pt-3', compact ? 'pb-3' : 'pb-4')}>
        <div className="flex items-center justify-between gap-3">
          <dl className="flex gap-5">
            <div className="flex items-baseline gap-1.5"><dd className="figure text-[28px] leading-none">{station.available}</dd><dt className="text-[14px] text-muted">{t('station.motos')}</dt></div>
            <div className="flex items-baseline gap-1.5"><dd className="figure text-[28px] leading-none">{station.spots}</dd><dt className="text-[14px] text-muted"><span className="mr-1 inline-grid size-[18px] place-items-center rounded-[4px] bg-[#1f5fbf] text-[12px] font-bold text-white" aria-hidden>P</span>{t('station.parking')}</dt></div>
          </dl>
          <StationPill status={station.status} />
        </div>
        {!compact && !here && trip.legs.length > 0 && <div className="mt-3 shrink-0"><ElevationProfile path={buildPath(trip.legs)} height={44} /></div>}
        <ul aria-label={t('station.docked')} className={compact ? 'no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4' : 'thin-scroll -mx-2 mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line pt-1'}>
          {motos.map((m) => (
            <li key={m.id} className="shrink-0">
              <button type="button" aria-pressed={ui.motoId === m.id} onClick={() => { ui.selectMoto(m.id); ui.setSheet('half') }} className={clsx('flex items-center gap-3 rounded-xl px-2 py-1.5 text-left transition', !compact && 'w-full', ui.motoId === m.id ? 'bg-amber text-amber-ink' : 'hover:bg-raised')}>
                <MotoPhoto model={m.model} className={compact ? 'h-9 w-13' : 'h-12 w-18 shrink-0'} />
                <span className="min-w-0"><span className="block truncate text-[15px] leading-tight font-semibold">{m.model}</span><span className={clsx('tnum block text-[13.500px]', ui.motoId !== m.id && 'text-muted')}>{m.status === 'available' ? `${i18n.n(rangeKm(m))} km · ${i18n.money(m.ratePerMin)}/min` : t(`moto.status.${m.status}`)}</span></span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex shrink-0 gap-2">
          <Button size="sm" tone="amber" className="min-w-0 flex-1 px-2.5!" disabled={isDest || here} icon={<Navigation size={16} />} onClick={() => { if (nav.planTo(station)) toast('toast.routeSet', { station: station.name }); if (!compact) ui.selectStation(null) }}>{t(isDest ? 'station.routed' : 'station.routeHere')}</Button>
          <Button size="sm" className="min-w-0 flex-1 px-2.5!" onClick={goNearest}>{t('station.nearest')}</Button>
          <IconButton className="size-9!" aria-pressed={fav} label={t(fav ? 'action.unfavorite' : 'action.favorite')} onClick={() => data.toggleFavorite(station.id)}><Star size={16} className={fav ? 'fill-amber text-amber-text' : ''} /></IconButton>
        </div>
      </div>
    </section>
  )
}

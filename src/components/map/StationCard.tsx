import clsx from 'clsx'
import { CircleParking, Motorbike, Navigation, Star, X } from 'lucide-react'
import type { CSSProperties } from 'react'
import { useData } from '../../contexts/DataContext'
import { closest, useNavigation, useStationDistances } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import type { StationInfo } from '../../types'
import { Pill, StationPill } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { NotchedCard } from '../ui/NotchedCard'
import { RouteSquiggle } from '../ui/RouteGraphics'

export function StationCard({ station, style, className }: { station: StationInfo; style?: CSSProperties; className?: string }) {
  const i18n = useI18n(), { t } = i18n, ui = useUI(), data = useData(), nav = useNavigation(), toast = useToast()
  const trip = useStationDistances().get(station.id)!
  const motos = data.motos.filter((m) => m.stationId === station.id)
  const isDest = nav.journey?.destId === station.id, here = trip.meters < 15
  const fav = data.favorites.includes(station.id)

  const goNearest = () => {
    const best = closest(nav.position, data.allStations.filter((s) => s.available > 0 && s.id !== station.id))
    if (!best) return toast('toast.noMotos', undefined, 'warn')
    ui.selectStation(best.id)
    ui.focusOn({ x: best.x, y: best.y })
  }

  return (
    <NotchedCard side="bottom" label={station.name} className={clsx('animate-fade', className)} style={style} button={<IconButton tone="glass" label={t('action.close')} onClick={() => ui.selectStation(null)}><X size={20} strokeWidth={1.6} /></IconButton>}>
      <div className="px-6 pt-5 pb-8" data-scrollable>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[20px] leading-[1.2]"><span className="tnum">#{String(station.code).padStart(2, '0')}</span> {station.name}</h3>
          <StationPill status={station.status} />
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <dl className="flex gap-3">
            <div><dt className="mb-1.5 text-[14px] text-muted">{t('station.motos')}</dt><dd><Pill tone={station.available ? 'amber' : 'neutral'}><Motorbike size={17} strokeWidth={1.8} />{station.available}</Pill></dd></div>
            <div><dt className="mb-1.5 text-[14px] text-muted">{t('station.parking')}</dt><dd><Pill><CircleParking size={17} strokeWidth={1.8} />{station.spots}</Pill></dd></div>
          </dl>
          <div className="text-right">
            <p className="tnum text-[14px] whitespace-nowrap">{here ? t('station.here') : <>{i18n.distance(trip.meters)} <span className="text-muted">· {i18n.minutes(nav.riding ? trip.ride : trip.walk)}</span></>}</p>
            {!here && <RouteSquiggle legs={trip.legs} className="mt-1 ml-auto h-9 w-[100px]" />}
          </div>
        </div>
        {motos.length > 0 && (
          <div className="no-scrollbar -mx-6 mt-3 flex gap-1.5 overflow-x-auto px-6 py-0.5" aria-label={t('station.docked')}>
            {motos.map((m) => (
              <button key={m.id} type="button" aria-pressed={ui.motoId === m.id} onClick={() => { ui.selectMoto(m.id); ui.setSheet('half') }} className={clsx('tnum flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13.500px] font-semibold transition', ui.motoId === m.id ? 'bg-ink text-panel' : 'bg-raised hover:brightness-95', m.status !== 'available' && 'opacity-60')}>
                <i className="size-2.5 rounded-full shadow-[0_0_0_1.5px_#8888]" style={{ background: m.paint }} />{m.model}
              </button>
            ))}
          </div>
        )}
        <div className="mt-3 flex items-center gap-1.5">
          <Button size="sm" tone="amber" className="min-w-0 flex-1 px-2.5" disabled={isDest || here} icon={<Navigation size={16} />} onClick={() => nav.planTo(station) && toast('toast.routeSet', { station: station.name })}>{t(isDest ? 'station.routed' : 'station.routeHere')}</Button>
          <Button size="sm" className="min-w-0 flex-1 px-2.5" onClick={goNearest}>{t('station.nearest')}</Button>
          <IconButton className="size-9!" aria-pressed={fav} label={t(fav ? 'action.unfavorite' : 'action.favorite')} onClick={() => data.toggleFavorite(station.id)}><Star size={16} className={fav ? 'fill-amber text-amber' : ''} /></IconButton>
        </div>
      </div>
    </NotchedCard>
  )
}

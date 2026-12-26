import { MapPin, Star } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useUI } from '../../contexts/UIContext'
import { rangeKm } from '../../utils/stations'
import { MotoActions } from '../fleet/MotoActions'
import { MotoGauges, MotoSpecs } from '../fleet/MotoFacts'
import { JourneyCard } from '../trips/JourneyCard'
import { useShowTrip } from '../trips/TripDetails'
import { MotoPill, Pill } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { MotoPhoto } from '../ui/MotoPhoto'
import { useActiveMoto } from './useActiveMoto'

/** The active moto, parked along the bottom edge. Full on the map, one line elsewhere. */
export function MotoDeck({ slim }: { slim: boolean }) {
  const i18n = useI18n(), { t } = i18n, data = useData(), ui = useUI(), show = useShowTrip()
  const { moto, last, latest, station, fav } = useActiveMoto()
  const trips = data.trips.length

  if (slim) return (
    <section aria-label={t('panel.aria')} className="flex h-[76px] shrink-0 items-center gap-5 border-t border-line bg-surface px-5">
      <MotoPhoto model={moto.model} className="h-[62px] w-24 shrink-0" />
      <div className="min-w-0 flex-1"><p className="truncate font-sign text-[22px] leading-tight font-semibold">{moto.model}</p><p className="tnum truncate text-[14px] text-muted">{t('moto.code', { code: moto.code })} · {t(`moto.status.${moto.status}`)} · {i18n.n(moto.energy)}% · {i18n.n(rangeKm(moto))} km</p></div>
      <div className="max-w-[440px] min-w-[300px]"><MotoActions moto={moto} /></div>
    </section>
  )

  return (
    <section aria-label={t('panel.aria')} className="relative z-20 grid h-[204px] shrink-0 grid-rows-[minmax(0,1fr)] grid-cols-[250px_minmax(0,1fr)_210px_216px] items-center gap-x-7 border-t border-line bg-surface pr-6 min-[1560px]:grid-cols-[330px_minmax(0,1fr)_220px_220px_350px] [@media(max-height:800px)]:h-[178px]">
      <div className="relative h-full"><MotoPhoto key={moto.id} model={moto.model} title={t('moto.artAlt', { model: moto.model })} className="pointer-events-none absolute bottom-3 left-5 h-[calc(100%+22px)] w-[calc(100%-20px)] animate-rise object-bottom" /></div>
      <div className="min-w-0">
        <div className="flex flex-wrap gap-1.5"><Pill tone="amber">{t('moto.code', { code: moto.code })}</Pill><MotoPill status={moto.status} /></div>
        <h2 className="mt-2 text-[30px] leading-[1.02]">{moto.model}</h2>
        <MotoSpecs moto={moto} className="mt-1 text-[14.500px]" />
        <p className="mt-1.5 line-clamp-2 text-[14px] leading-snug max-[1559px]:hidden">{i18n.text(moto.note)}</p>
        <button type="button" onClick={() => ui.openTrip(last.id)} className="tnum mt-1.5 max-w-full truncate text-left text-[14px] underline decoration-track underline-offset-3 hover:decoration-ink min-[1560px]:hidden">{t('trip.last')}: {data.allStations.find((s) => s.id === last.toId)!.name}, {i18n.distance(last.distanceM)}</button>
      </div>
      <MotoGauges moto={moto} className="grid grid-cols-[auto_auto_auto] justify-between gap-x-4 gap-y-4" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
        <MotoActions moto={moto} stack />
        <div className="grid grid-cols-2 gap-2">
          <IconButton className="w-full!" aria-pressed={fav} label={t(fav ? 'action.unfavorite' : 'action.favorite')} onClick={() => data.toggleFavorite(moto.id)}><Star size={18} className={fav ? 'fill-amber text-amber-text' : ''} /></IconButton>
          <IconButton className="w-full!" disabled={!station} label={t('moto.showStation')} onClick={() => { ui.selectHazard(null); ui.selectStation(station!.id); ui.focusOn(station!) }}><MapPin size={18} /></IconButton>
        </div>
      </div>
      <div className="h-full min-h-0 self-stretch border-l border-line py-3 pl-4 max-[1559px]:hidden">
        <div className="mb-0.5 flex items-center justify-between pl-3"><h2 className="text-[19px]">{t('trip.latest')} <span className="tnum text-muted">{trips}</span></h2><Button size="sm" tone="ghost" className="px-3!" onClick={() => ui.setView('trips')}>{t('action.viewAll')}</Button></div>
        <div className="thin-scroll h-[calc(100%-36px)] overflow-y-auto"><JourneyCard trip={last} label={t('trip.last')} onClick={() => ui.openTrip(last.id)} />{latest.slice(0, 4).map((q) => <JourneyCard key={q.id} trip={q} active={ui.previewTripId === q.id} onClick={() => (ui.previewTripId === q.id ? ui.openTrip(q.id) : show(q))} />)}</div>
      </div>
    </section>
  )
}

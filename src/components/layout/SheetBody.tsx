import { MapPin, Star } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useUI } from '../../contexts/UIContext'
import { MotoActions } from '../fleet/MotoActions'
import { MotoGauges, MotoSpecs } from '../fleet/MotoFacts'
import { JourneyCard } from '../trips/JourneyCard'
import { useShowTrip } from '../trips/TripDetails'
import { MotoPill } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { MotoPhoto } from '../ui/MotoPhoto'
import { useActiveMoto } from './useActiveMoto'

/** Phone and tablet version of the moto deck, stacked inside the bottom sheet. */
export function SheetBody() {
  const i18n = useI18n(), { t } = i18n, data = useData(), ui = useUI(), show = useShowTrip()
  const { moto, last, latest, station, fav } = useActiveMoto()
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0"><MotoPill status={moto.status} /><MotoSpecs moto={moto} className="mt-1.5 text-[14px]" /></div>
        <div className="flex gap-2">
          <IconButton aria-pressed={fav} label={t(fav ? 'action.unfavorite' : 'action.favorite')} onClick={() => data.toggleFavorite(moto.id)}><Star size={18} className={fav ? 'fill-amber text-amber-text' : ''} /></IconButton>
          <IconButton disabled={!station} label={t('moto.showStation')} onClick={() => { ui.setView('map'); ui.selectStation(station!.id); ui.focusOn(station!); ui.setSheet('peek') }}><MapPin size={18} /></IconButton>
        </div>
      </div>
      <MotoPhoto key={moto.id} model={moto.model} title={t('moto.artAlt', { model: moto.model })} className="mx-auto my-2 h-[210px] w-full max-w-[400px] animate-rise" />
      <MotoGauges moto={moto} className="grid grid-cols-3 gap-x-4 gap-y-4 rounded-2xl bg-surface p-4" />
      <div className="sticky bottom-0 z-10 -mx-2 mt-2 bg-panel px-2 py-2"><MotoActions moto={moto} /></div>
      <p className="mt-1 text-[14.500px] leading-snug text-muted">{i18n.text(moto.note)}</p>
      <div className="mt-5 mb-1 flex items-center justify-between"><h2 className="text-[22px]">{t('trip.latest')} <span className="tnum text-muted">{data.trips.length}</span></h2><Button size="sm" onClick={() => { ui.setView('trips'); ui.setSheet('peek') }}>{t('action.viewAll')}</Button></div>
      <div className="rounded-2xl bg-surface p-1"><JourneyCard trip={last} label={t('trip.last')} onClick={() => ui.openTrip(last.id)} />{latest.slice(0, 3).map((q) => <JourneyCard key={q.id} trip={q} active={ui.previewTripId === q.id} onClick={() => (ui.previewTripId === q.id ? ui.openTrip(q.id) : show(q))} />)}</div>
      <div className="h-7" />
    </>
  )
}

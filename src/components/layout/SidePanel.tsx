import { ArrowUpRight, Ellipsis, ListFilter, MapPin, Motorbike, Star, Warehouse } from 'lucide-react'
import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useUI } from '../../contexts/UIContext'
import { stationById } from '../../mocks/stations'
import { MotoActions } from '../fleet/MotoActions'
import { MotoHero } from '../fleet/MotoHero'
import { JourneyCard } from '../trips/JourneyCard'
import { useShowTrip } from '../trips/TripDetails'
import { MotoPill, Pill } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { NotchedCard } from '../ui/NotchedCard'
import { Popover } from '../ui/Popover'
import { SearchBox } from '../ui/SearchBox'
import { AccountMenu, NoticeBell } from './HeaderControls'

export function SidePanelBody({ compact }: { compact?: boolean }) {
  const i18n = useI18n(), { t } = i18n, data = useData(), ui = useUI(), show = useShowTrip()
  const [sort, setSort] = useState<'recent' | 'longest'>('recent')
  const moto = data.motos.find((m) => m.id === ui.motoId) ?? data.motos[0]
  const station = moto.stationId ? data.allStations.find((s) => s.id === moto.stationId) : null
  const own = data.trips.find((q) => q.motoId === moto.id), last = own ?? data.trips[0], fav = data.favorites.includes(moto.id)
  const latest = data.trips.filter((q) => q.id !== last.id).sort((a, b) => (sort === 'longest' ? b.distanceM - a.distanceM : 0)).slice(0, 3)
  const item = 'flex h-11 w-full items-center gap-3 rounded-full px-4 text-left hover:bg-raised'

  return (
    <>
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {!compact && <h2 className="truncate text-[27px] leading-tight">{moto.model}</h2>}
          <p className="text-[15px] text-muted">{t(`category.${moto.category}`)}, {moto.engine}</p>
          <div className="mt-2 flex flex-wrap gap-1.5"><Pill tone="accent">{t('moto.code', { code: moto.code })}</Pill><MotoPill status={moto.status} /></div>
        </div>
        <Popover className="w-64 p-2!" trigger={({ open, toggle }) => <IconButton label={t('moto.more')} aria-expanded={open} onClick={toggle}><Ellipsis size={20} /></IconButton>}>
          {(close) => <>
            <button type="button" className={item} onClick={() => { data.toggleFavorite(moto.id); close() }}><Star size={18} className={fav ? 'fill-accent text-accent' : ''} />{t(fav ? 'action.unfavorite' : 'action.favorite')}</button>
            <button type="button" disabled={!station} className={`${item} disabled:opacity-45`} onClick={() => { if (station) { ui.setView('map'); ui.selectStation(station.id); ui.focusOn(station); ui.setSheet('peek') } close() }}><MapPin size={18} />{t('moto.showStation')}</button>
            <button type="button" className={item} onClick={() => { ui.setView('fleet'); ui.setSheet('peek'); close() }}><Warehouse size={18} />{t('nav.fleet')}</button>
          </>}
        </Popover>
      </div>
      <div className="-mt-3"><MotoHero moto={moto} /></div>

      <NotchedCard side="top" className="-mt-2" label={t('trip.last')} button={<IconButton tone="glass" label={t('trip.openLast')} onClick={() => ui.openTrip(last.id)}><ArrowUpRight size={21} strokeWidth={1.6} /></IconButton>}>
        <div className="px-6 pt-6 pb-5">
          <div className="flex items-center justify-between"><h3 className="text-[19px] text-muted">{t(own ? 'trip.lastOwn' : 'trip.last')}</h3><Pill>{i18n.day(last.startedAt)} · {i18n.time(last.startedAt)}</Pill></div>
          <div className="mt-3 flex items-center" aria-hidden><i className="size-2.5 rounded-full border-2 border-accent" /><i className="h-px flex-1 bg-accent" /><span className="grid size-10 place-items-center rounded-full bg-accent text-accent-ink"><Motorbike size={20} strokeWidth={1.8} /></span><i className="h-px flex-1 bg-accent" /><i className="size-2.5 rounded-full border-2 border-accent" /></div>
          <div className="tnum mt-1.5 flex items-baseline justify-between gap-2 text-[16px]"><span className="min-w-0 flex-1 truncate">{stationById.get(last.fromId)!.name}</span><span className="text-[14px] text-muted">{i18n.distance(last.distanceM)} · {i18n.minutes(last.durationMin)}</span><span className="min-w-0 flex-1 truncate text-right">{stationById.get(last.toId)!.name}</span></div>
        </div>
      </NotchedCard>

      <div className="sticky bottom-0 z-10 -mx-2 mt-3 bg-panel/90 px-2 py-2 backdrop-blur-sm"><MotoActions moto={moto} /></div>
      <p className="mt-1 text-[14.500px] leading-snug text-muted">{i18n.text(moto.note)} <span className="tnum whitespace-nowrap">{i18n.n(moto.odometerKm)} km.</span></p>

      <div className="mt-6 mb-3 flex items-center justify-between gap-2">
        <h2 className="text-[22px]">{t('trip.latest')} <span className="tnum text-[16px] text-muted">{data.trips.length}</span></h2>
        <div className="flex gap-1.5"><IconButton aria-pressed={sort === 'longest'} label={t(sort === 'recent' ? 'trip.sortLongest' : 'trip.sortRecent')} onClick={() => setSort(sort === 'recent' ? 'longest' : 'recent')}><ListFilter size={19} strokeWidth={1.7} className={sort === 'longest' ? 'rotate-180' : ''} /></IconButton><Button className="px-4" onClick={() => { ui.setView('trips'); ui.setSheet('peek') }}>{t('action.viewAll')}</Button></div>
      </div>
      <div className="grid gap-2">{latest.map((q) => <JourneyCard key={q.id} trip={q} active={ui.previewTripId === q.id} onClick={() => (ui.previewTripId === q.id ? ui.openTrip(q.id) : show(q))} />)}</div>
      <div className="h-7" />
    </>
  )
}

export function SidePanel() {
  const { t } = useI18n()
  return (
    <aside aria-label={t('panel.aria')} className="flex min-w-0 flex-1 flex-col">
      <div className="relative z-30 flex items-center gap-2 px-8 pt-8 pb-5"><SearchBox className="flex-1" /><NoticeBell /><span className="mx-1.5 h-6 w-px bg-line" /><AccountMenu /></div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-8"><SidePanelBody /></div>
    </aside>
  )
}

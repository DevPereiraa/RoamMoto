import { Map as MapIcon, Repeat } from 'lucide-react'
import { useMemo } from 'react'
import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useUI } from '../../contexts/UIContext'
import { useNavigation } from '../../contexts/NavigationContext'
import { useToast } from '../../contexts/ToastContext'
import type { Trip } from '../../types'
import { boundsOf, buildPath, hazardsAlong } from '../../utils/network'
import { Button } from '../ui/Button'
import { hazardIcons } from '../ui/Marks'
import { Modal } from '../ui/Modal'
import { ElevationProfile, RouteThumb } from '../ui/RouteGraphics'

export function useShowTrip() {
  const ui = useUI()
  return (trip: Trip) => { ui.selectStation(null); ui.selectHazard(null); ui.previewTrip(trip.id); ui.setView('map'); ui.setSheet('peek'); const b = boundsOf(buildPath(trip.legs).pts); ui.focusOn({ x: b.x0, y: b.y0, bounds: b }) }
}

export function TripDetails({ trip }: { trip: Trip }) {
  const i18n = useI18n(), { t } = i18n, ui = useUI(), data = useData(), nav = useNavigation(), toast = useToast(), show = useShowTrip()
  const path = useMemo(() => buildPath(trip.legs), [trip]), moto = data.motos.find((m) => m.id === trip.motoId)!
  const [from, to] = [trip.fromId, trip.toId].map((id) => data.allStations.find((s) => s.id === id)!)
  const known = hazardsAlong(trip.legs, data.hazards.filter((h) => h.status === 'active'))
  const facts = [[t('trip.duration'), i18n.minutes(trip.durationMin)], [t('trip.distance'), i18n.distance(trip.distanceM)], [t('trip.average'), `${i18n.n(trip.distanceM / 1000 / (trip.durationMin / 60))} km/h`], [t('trip.cost'), i18n.money(trip.cost)]]
  return (
    <Modal variant="drawer" title={t('trip.title', { from: from.name, to: to.name })} onClose={() => ui.openTrip(null)} footer={<>
      <Button icon={<Repeat size={17} />} onClick={() => { if (nav.planTo(to)) toast('toast.routeSet', { station: to.name }); ui.openTrip(null); ui.previewTrip(null); ui.selectStation(to.id); ui.setView('map') }}>{t('trip.repeat')}</Button>
      <Button tone="accent" icon={<MapIcon size={17} />} onClick={() => { show(trip); ui.openTrip(null) }}>{t('trip.showOnMap')}</Button></>}>
      <p className="text-muted first-letter:uppercase">{i18n.fullDay(trip.startedAt)}, {i18n.time(trip.startedAt)}</p>
      <RouteThumb legs={trip.legs} ratio={1.7} className="mt-4 aspect-[1.7] w-full rounded-[28px] bg-plate" />
      <dl className="tnum mt-5 grid grid-cols-2 gap-x-6 gap-y-4">{facts.map(([k, v]) => <div key={k}><dt className="text-[14px] text-muted">{k}</dt><dd className="text-[22px] leading-tight">{v}</dd></div>)}</dl>
      <h3 className="mt-7 mb-3 text-[17px]">{t('route.elevation')}</h3>
      <ElevationProfile path={path} marks={known.map((h) => ({ s: h.s, id: h.hazard.id }))} interactive />
      <h3 className="mt-7 mb-2 text-[17px]">{t('trip.moto')}</h3>
      <button type="button" onClick={() => { ui.selectMoto(moto.id); ui.openTrip(null); ui.setSheet('half') }} className="flex w-full items-center justify-between rounded-[20px] bg-surface px-4 py-3 text-left hover:bg-raised"><span>{moto.model}</span><span className="tnum text-muted">#{moto.code} · {moto.engine}</span></button>
      <h3 className="mt-7 mb-2 text-[17px]">{t('trip.hazardsNow')}</h3>
      {known.length === 0 && <p className="text-muted">{t('trip.noHazards')}</p>}
      <ul>{known.map(({ hazard: h }) => { const Icon = hazardIcons[h.kind]; return <li key={h.id} className="flex gap-3 border-t border-line py-3"><Icon size={19} strokeWidth={1.7} className="mt-0.5 shrink-0" /><span>{t(`hazard.${h.kind}`)}<span className="block text-[14px] text-muted">{i18n.text(h.note)}</span></span></li> })}</ul>
    </Modal>
  )
}

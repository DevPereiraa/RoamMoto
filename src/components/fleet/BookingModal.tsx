import { Check, Footprints } from 'lucide-react'
import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNavigation, useStationDistances } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import type { Moto, StationInfo } from '../../types'
import { findRoute, legsLength, nodeToRoad, rideMinutes, toMeters } from '../../utils/network'
import { rangeKm, rideCost, UNLOCK_FEE } from '../../utils/stations'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { MotoArt } from '../ui/MotoArt'
import { Select } from '../ui/Fields'

/** Two steps: hold the moto, then walk to it, pick a destination and unlock. */
export function BookingModal({ moto, station }: { moto: Moto; station: StationInfo }) {
  const i18n = useI18n(), { t } = i18n, data = useData(), nav = useNavigation(), ui = useUI(), toast = useToast()
  const reserved = data.rental?.motoId === moto.id
  const walk = useStationDistances().get(station.id)!
  const options = data.allStations.filter((s) => s.id !== station.id && s.spots > 0)
  const [destId, setDest] = useState(options.find((s) => s.id === ui.stationId)?.id ?? options[0].id)
  const [helmet, setHelmet] = useState(true), [busy, setBusy] = useState(false)
  const dest = options.find((s) => s.id === destId) ?? options[0]
  const { legs } = findRoute(nodeToRoad(station.nodeId), dest.nodeId), minutes = rideMinutes(legs), meters = toMeters(legsLength(legs))
  const close = () => ui.openBooking(null)
  const later = (fn: () => void) => { setBusy(true); setTimeout(() => { fn(); setBusy(false) }, 700) }

  const reserve = () => later(() => { data.reserve(moto.id); toast('toast.reserved', { code: moto.code }) })
  const start = () => later(() => {
    data.startRide(station.name)
    nav.placeRider(station.nodeId)
    // Let the rider land on the station before planning from it.
    setTimeout(() => {
      nav.planTo(dest)
      ui.selectStation(dest.id); ui.selectHazard(null); ui.previewTrip(null); ui.setView('map'); ui.setSheet('peek')
      ui.focusOn({ x: (station.x + dest.x) / 2, y: (station.y + dest.y) / 2, bounds: { x0: Math.min(station.x, dest.x), y0: Math.min(station.y, dest.y), x1: Math.max(station.x, dest.x), y1: Math.max(station.y, dest.y) } })
      toast('toast.rideStarted', { station: dest.name })
      close()
    }, 60)
  })

  const row = 'flex items-baseline justify-between gap-4 border-t border-line py-2.5'
  return (
    <Modal title={t(reserved ? 'booking.startTitle' : 'booking.title')} onClose={close} footer={reserved
      ? <><Button onClick={() => { data.cancelReservation(); toast('toast.cancelled', undefined, 'info'); close() }}>{t('booking.cancel')}</Button><Button tone="amber" busy={busy} onClick={start}>{t('ride.start')}</Button></>
      : <><Button onClick={close}>{t('action.close')}</Button><Button tone="amber" busy={busy} onClick={reserve}>{t('booking.confirm')}</Button></>}>
      <div className="flex items-center gap-4 overflow-hidden rounded-[28px] bg-surface pr-5 pl-3">
        <div className="h-32 w-32 shrink-0 overflow-hidden"><MotoArt category={moto.category} paint={moto.paint} electric={moto.power === 'electric'} className="mt-2 h-40 w-32" /></div>
        <div><p className="text-[19px] leading-tight">{moto.model}</p><p className="tnum text-muted">{t('moto.code', { code: moto.code })} · {moto.engine}</p><p className="tnum mt-1 text-[14px]">{i18n.n(rangeKm(moto))} km · {i18n.money(moto.ratePerMin)}/min</p></div>
      </div>
      {reserved && <p role="status" className="mt-3 flex items-center gap-2 rounded-full bg-ok-soft px-4 py-2.5 text-[14.500px] text-ok"><Check size={17} />{t('booking.held', { station: station.name })}</p>}
      <dl className="tnum mt-4">
        <div className={row.replace('border-t', '')}><dt className="text-muted">{t('booking.pickup')}</dt><dd className="text-right">{station.name}<span className="flex items-center justify-end gap-1 text-[14px] text-muted"><Footprints size={14} />{walk.meters < 15 ? t('station.here') : `${i18n.distance(walk.meters)} · ${i18n.minutes(walk.walk)}`}</span></dd></div>
        <div className={row}><dt className="text-muted">{t("booking.dest")}</dt><dd className="min-w-0"><Select label={t('booking.dest')} value={dest.id} onChange={setDest} options={options.map((s) => ({ value: s.id, label: `${s.name} (${t('station.spotsCount', { count: s.spots })})` }))} /></dd></div>
        <div className={row}><dt className="text-muted">{t('booking.estimate')}</dt><dd>{i18n.distance(meters)} · {i18n.minutes(minutes)}</dd></div>
        <div className={row}><dt className="text-muted">{t('booking.cost', { fee: i18n.money(UNLOCK_FEE) })}</dt><dd className="text-[20px]">{i18n.money(rideCost(moto, Math.round(minutes)))}</dd></div>
      </dl>
      <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-[20px] bg-surface px-4 py-3"><input type="checkbox" checked={helmet} onChange={(e) => setHelmet(e.target.checked)} className="size-5 accent-[#c47a00]" /><span>{t('booking.helmet', { count: moto.helmets })}</span></label>
      {!helmet && <p className="mt-2 px-4 text-[14px] text-muted">{t('booking.ownHelmet')}</p>}
      {meters / 1000 > rangeKm(moto) && <p className="mt-2 px-4 text-[14px] text-danger">{t('booking.rangeWarn')}</p>}
    </Modal>
  )
}

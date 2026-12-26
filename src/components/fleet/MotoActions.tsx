import { Pause, Play, SquareParking } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { closest, useNavigation } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import type { Moto } from '../../types'
import { Button } from '../ui/Button'

/** The one place that decides what can be done with a moto right now. */
export function MotoActions({ moto, stack }: { moto: Moto; stack?: boolean }) {
  const { t, money } = useI18n(), data = useData(), nav = useNavigation(), ui = useUI(), toast = useToast()
  const row = stack ? 'grid grid-cols-[minmax(0,1fr)] gap-2' : 'flex gap-2'
  const mine = data.rental?.motoId === moto.id

  if (mine && data.rental!.state === 'riding') {
    const drop = () => {
      const best = closest(nav.position, data.allStations.filter((s) => s.spots > 0))
      if (!best) return
      ui.setView('map'); ui.previewTrip(null); ui.selectStation(null); ui.selectHazard(null); ui.setSheet('peek')
      if (nav.planTo(best, [], true)) toast('toast.dropOff', { station: best.name })
    }
    return (
      <div className={row}>
        {nav.journey ? <Button size="lg" tone="amber" className="min-w-0 flex-1 px-3 max-sm:text-[15px]" icon={nav.playing ? <Pause size={18} /> : <Play size={18} />} onClick={() => { ui.setView('map'); ui.setSheet('peek'); nav.setPlaying(!nav.playing) }}>{t(nav.playing ? 'player.pause' : 'ride.resume')}</Button> : <Button size="lg" tone="amber" className="flex-1" onClick={() => ui.setView('stations')}>{t('ride.chooseDest')}</Button>}
        <Button size="lg" tone="plain" className="min-w-0 flex-1 px-3 max-sm:text-[15px]" icon={<SquareParking size={18} />} onClick={drop}>{t('ride.dropOff')}</Button>
      </div>
    )
  }
  if (mine) return (
    <div className={row}>
      <Button size="lg" tone="amber" className="flex-1" onClick={() => ui.openBooking(moto.id)}>{t('ride.start')}</Button>
      <Button size="lg" tone="plain" onClick={() => { data.cancelReservation(); toast('toast.cancelled', undefined, 'info') }}>{t('action.cancel')}</Button>
    </div>
  )
  const blocked = moto.status !== 'available' ? t(`moto.why.${moto.status}`) : data.rental ? t('moto.why.busy') : null
  if (blocked) return <div className={stack ? 'grid grid-cols-[minmax(0,1fr)] gap-2' : 'flex items-center gap-3'}><Button size="lg" tone="amber" disabled className="shrink-0">{t('ride.reserve')}</Button><p className="text-[14px] leading-snug text-muted">{blocked}</p></div>
  return <Button size="lg" tone="amber" className="w-full min-w-0 px-3!" onClick={() => ui.openBooking(moto.id)}>{t('ride.reserveFor', { price: money(moto.ratePerMin) })}</Button>
}

import clsx from 'clsx'
import { Pause, Play, X } from 'lucide-react'
import { useNavigation } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { ElevationProfile } from '../ui/RouteGraphics'

const SPEEDS = [1, 4, 12]
/** Route simulator as a direction sign: where to, how far, and the controls. */
export function RoutePlayer({ className, profile }: { className?: string; profile?: boolean }) {
  const nav = useNavigation(), i18n = useI18n(), { t } = i18n
  if (!nav.journey || !nav.path) return null
  const btn = 'h-11 rounded-xl bg-white/15 font-semibold hover:bg-white/25'
  return (
    <section aria-label={t('player.title')} className={clsx('road-sign px-5 pt-4 pb-4', className)}>
      <p className="truncate font-sign text-[21px] leading-tight font-semibold">{nav.dest?.name}</p>
      <div className="flex items-end justify-between gap-3">
        <p className="figure leading-none whitespace-nowrap"><span className="text-[42px] leading-none">{i18n.distance(nav.remaining)}</span><span className="ml-2 text-[19px] text-white/85">{i18n.minutes(nav.eta)}</span></p>
        <div className="flex gap-1.5">
          {!nav.riding && <button type="button" aria-label={t('player.end')} onClick={nav.stop} className={clsx(btn, 'grid w-11 place-items-center')}><X size={18} /></button>}
          <button type="button" aria-label={t('player.speed', { speed: nav.speed })} onClick={() => nav.setSpeed(SPEEDS[(SPEEDS.indexOf(nav.speed) + 1) % SPEEDS.length])} className={clsx(btn, 'tnum w-12 text-[15px]')}>{nav.speed}×</button>
          <button type="button" aria-label={t(nav.playing ? 'player.pause' : 'player.play')} onClick={() => nav.setPlaying(!nav.playing)} className="grid h-11 w-14 place-items-center rounded-xl bg-[#ffcd1c] text-[#1a1603] transition hover:brightness-105 active:scale-95">{nav.playing ? <Pause size={21} fill="currentColor" strokeWidth={0} /> : <Play size={21} fill="currentColor" strokeWidth={0} />}</button>
        </div>
      </div>
      {profile && <div className="mt-2"><ElevationProfile path={nav.path} progress={nav.s} marks={nav.onRoute.map((h) => ({ s: h.s, id: h.hazard.id }))} height={40} onDark /></div>}
    </section>
  )
}

import clsx from 'clsx'
import { Navigation, Pause, Play, X } from 'lucide-react'
import { useNavigation } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { IconButton } from '../ui/Button'
import { ElevationProfile } from '../ui/RouteGraphics'

const SPEEDS = [1, 4, 12]
/** Route simulator: play, speed, distance left and the elevation still to come. */
export function RoutePlayer({ className }: { className?: string }) {
  const nav = useNavigation(), i18n = useI18n(), { t } = i18n
  if (!nav.journey || !nav.path) return null
  const marks = nav.onRoute.map((h) => ({ s: h.s, id: h.hazard.id }))
  return (
    <section aria-label={t('player.title')} className={clsx('glass glass-ring animate-rise rounded-[30px] p-3', className)}>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={t(nav.playing ? 'player.pause' : 'player.play')} onClick={() => nav.setPlaying(!nav.playing)} className="grid size-12 shrink-0 place-items-center rounded-full bg-[#ffb238] text-[#1d1405] transition hover:brightness-105 active:scale-95">{nav.playing ? <Pause size={21} fill="currentColor" strokeWidth={0} /> : <Play size={21} fill="currentColor" strokeWidth={0} className="ml-0.5" />}</button>
        <div className="min-w-0 flex-1">
          <p className="tnum text-[18px] leading-tight whitespace-nowrap max-sm:text-[15.5px]">{i18n.distance(nav.remaining)} <span className="text-white/80">{t('player.left')} · {i18n.minutes(nav.eta)}</span></p>
          <p className="flex items-center gap-1.5 truncate text-[14px] text-white/85"><Navigation size={13} className="shrink-0" />{nav.dest?.name}</p>
        </div>
        <button type="button" aria-label={t('player.speed', { speed: nav.speed })} onClick={() => nav.setSpeed(SPEEDS[(SPEEDS.indexOf(nav.speed) + 1) % SPEEDS.length])} className="tnum h-10 min-w-11 rounded-full bg-white/15 px-3 text-[14px] font-semibold hover:bg-white/25">{nav.speed}×</button>
        {!nav.riding && <IconButton tone="glass" className="size-10!" label={t('player.end')} onClick={nav.stop}><X size={17} /></IconButton>}
      </div>
      <div className="mt-2 px-1"><ElevationProfile path={nav.path} progress={nav.s} marks={marks} height={46} onDark /></div>
    </section>
  )
}

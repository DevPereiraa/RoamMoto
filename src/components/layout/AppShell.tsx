import clsx from 'clsx'
import { ChevronUp, House, MapPinned, Motorbike, Route, SlidersVertical, TriangleAlert, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNavigation } from '../../contexts/NavigationContext'
import { usePrefs } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import { useElementSize } from '../../hooks/useElementSize'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import type { ViewId } from '../../types'
import { BookingModal } from '../fleet/BookingModal'
import { FleetView } from '../fleet/FleetView'
import { HazardForm } from '../hazards/HazardForm'
import { HazardsView } from '../hazards/HazardsView'
import { MapView } from '../map/MapView'
import { OpsView } from '../ops/OpsView'
import { StationsView } from '../stations/StationsView'
import { TripDetails } from '../trips/TripDetails'
import { TripsView } from '../trips/TripsView'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Marks'
import { Modal } from '../ui/Modal'
import { SearchBox } from '../ui/SearchBox'
import { Toasts } from '../ui/Toasts'
import { Backdrop } from './Backdrop'
import { AccountMenu, LanguageSelect, NoticeBell, ThemeToggle } from './HeaderControls'
import { SidePanel, SidePanelBody } from './SidePanel'

const NAV: { id: ViewId; Icon: LucideIcon }[] = [{ id: 'map', Icon: House }, { id: 'stations', Icon: MapPinned }, { id: 'fleet', Icon: Motorbike }, { id: 'hazards', Icon: TriangleAlert }, { id: 'trips', Icon: Route }]
const useNavItems = () => { const { mode } = usePrefs(); return mode === 'ops' ? [...NAV, { id: 'ops' as ViewId, Icon: SlidersVertical }] : NAV }
const VIEWS = { map: MapView, stations: StationsView, fleet: FleetView, hazards: HazardsView, trips: TripsView, ops: OpsView }

/** Right pane outline: large left corners and a soft bite that makes room for the resize handle. */
function panePath(w: number, h: number) {
  const r = 58, m = h / 2, b = 30
  return `M${w} 0H${r}C22 0 0 22 0 ${r}V${m - 96}C0 ${m - 52} ${b} ${m - 48} ${b} ${m}S0 ${m + 52} 0 ${m + 96}V${h - r}C0 ${h - 22} 22 ${h} ${r} ${h}H${w}Z`
}

function DesktopNav({ onMap }: { onMap: boolean }) {
  const ui = useUI(), { t } = usePrefs().i18n, items = useNavItems()
  return (
    <header className={clsx('absolute inset-x-0 top-0 z-30 flex items-center justify-between px-8 pt-8', onMap ? 'text-white' : 'bg-gradient-to-b from-view from-75% to-transparent pb-6 text-ink')}>
      <button type="button" aria-label={t('nav.map')} onClick={() => ui.setView('map')} className="rounded-lg"><Logo /></button>
      <nav aria-label={t('nav.aria')} className="flex gap-2">
        {items.map(({ id, Icon }) => {
          const on = ui.view === id
          return (
            <button key={id} type="button" aria-label={t(`nav.${id}`)} aria-current={on ? 'page' : undefined} onClick={() => ui.setView(id)} className={clsx('group relative grid size-11 place-items-center rounded-full transition duration-300', on ? clsx('-translate-y-3', onMap ? 'bg-white text-black' : 'bg-ink text-view') : onMap ? 'glass glass-ring hover:brightness-125' : 'bg-control shadow-[inset_0_0_0_1px_var(--line)] hover:bg-raised')}>
              <Icon size={20} strokeWidth={1.6} />
              {on && <i className="absolute -bottom-[11px] size-[5px] rounded-full bg-current" style={{ color: onMap ? '#fff' : 'var(--ink)' }} />}
              <span aria-hidden className="pointer-events-none absolute top-[calc(100%+12px)] left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/85 px-3 py-1 text-[13px] whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">{t(`nav.${id}`)}</span>
            </button>
          )
        })}
      </nav>
      <div className="flex gap-2"><LanguageSelect glass={onMap} /><ThemeToggle glass={onMap} /></div>
    </header>
  )
}

function Desktop() {
  const ui = useUI(), { split, update, i18n: { t } } = usePrefs(), View = VIEWS[ui.view], onMap = ui.view === 'map'
  const [pane, { w, h }] = useElementSize<HTMLDivElement>(), shell = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(split), drag = useRef(false)
  useEffect(() => setLive(split), [split])
  const lim = (v: number) => Math.min(0.72, Math.max(0.55, v))
  const move = (e: PointerEvent) => { if (!drag.current) return; const r = shell.current!.getBoundingClientRect(); setLive(lim((r.right - e.clientX) / r.width)) }
  const stop = () => { if (drag.current) { drag.current = false; update({ split: live }) } }
  return (
    <div className="relative isolate h-full p-6 min-[1500px]:p-10">
      <Backdrop />
      <div ref={shell} className="relative mx-auto flex h-full max-w-[1900px] overflow-hidden rounded-[52px] bg-panel" style={{ boxShadow: 'var(--shell-shadow)' }}>
        <SidePanel />
        <main ref={pane} className="relative h-full shrink-0" style={{ width: `min(${live * 100}%, calc(100% - 410px))`, clipPath: w ? `path("${panePath(w, h)}")` : undefined }}>
          <View /><DesktopNav onMap={onMap} />
        </main>
        <div className="absolute inset-y-0 z-20 w-0" style={{ right: `min(${live * 100}%, calc(100% - 410px))` }}>
          <div role="separator" aria-orientation="vertical" aria-label={t('panel.resize')} aria-valuenow={Math.round(live * 100)} aria-valuemin={55} aria-valuemax={72} tabIndex={0} onDoubleClick={() => update({ split: 0.665 })}
            onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}
            onKeyDown={(e) => { if (e.key === 'ArrowLeft') update({ split: lim(split + 0.02) }); if (e.key === 'ArrowRight') update({ split: lim(split - 0.02) }) }}
            className="group absolute top-1/2 -left-[2px] grid h-20 w-6 -translate-y-1/2 cursor-col-resize touch-none place-items-center rounded-full"><i className="h-10 w-1 rounded-full bg-muted/60 transition group-hover:h-14 group-hover:bg-ink" /></div>
        </div>
      </div>
    </div>
  )
}

function Sheet() {
  const ui = useUI(), data = useData(), { t } = usePrefs().i18n, moto = data.motos.find((m) => m.id === ui.motoId)!
  const [dy, setDy] = useState<number | null>(null), start = useRef(0)
  const order = ['peek', 'half', 'full'] as const, height = { peek: 72, half: innerHeight * 0.54, full: innerHeight - 160 }[ui.sheet]
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => { if (ui.sheet === 'peek') body.current?.scrollTo(0, 0) }, [ui.sheet])
  const end = () => {
    if (dy === null) return
    const i = order.indexOf(ui.sheet)
    if (Math.abs(dy) < 8) ui.setSheet(ui.sheet === 'peek' ? 'half' : 'peek'); else ui.setSheet(order[Math.min(2, Math.max(0, i + (dy < 0 ? 1 : -1)))])
    setDy(null)
  }
  return (
    <section aria-label={t('panel.aria')} className={clsx('absolute inset-x-3 bottom-[84px] z-20 mx-auto flex max-w-[480px] flex-col overflow-hidden rounded-[32px] bg-panel shadow-[0_14px_40px_-8px_#0008,inset_0_0_0_1px_var(--line)]', dy === null && 'transition-[height] duration-300 ease-out')} style={{ height: Math.max(72, Math.min(innerHeight - 160, height - (dy ?? 0))) }}>
      <button type="button" aria-expanded={ui.sheet !== 'peek'} aria-label={t('panel.toggle')} className="flex h-[72px] w-full shrink-0 touch-none items-center justify-between gap-3 px-5 pt-2 text-left"
        onPointerDown={(e) => { start.current = e.clientY; setDy(0); e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={(e) => dy !== null && setDy(e.clientY - start.current)} onPointerUp={end} onPointerCancel={() => setDy(null)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ui.setSheet(ui.sheet === 'peek' ? 'half' : 'peek') } }}>
        <i className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-muted/50" />
        <span className="min-w-0"><span className="block truncate text-[18px] leading-tight">{moto.model}</span><span className="tnum block truncate text-[14px] text-muted">{t('moto.code', { code: moto.code })} · {t(`moto.status.${moto.status}`)}</span></span>
        <ChevronUp size={22} className={clsx('shrink-0 transition', ui.sheet !== 'peek' && 'rotate-180')} />
      </button>
      <div ref={body} inert={ui.sheet === 'peek'} className="no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pt-2"><SidePanelBody compact /></div>
    </section>
  )
}

/** Floating glass bar. One highlight slides to the current view. */
function TabBar() {
  const ui = useUI(), { t } = usePrefs().i18n, items = useNavItems(), at = items.findIndex((q) => q.id === ui.view)
  return (
    <nav aria-label={t('nav.aria')} className="absolute inset-x-3 bottom-3 z-30 mx-auto flex h-16 max-w-[480px] rounded-full bg-surface/75 p-1.5 shadow-[0_14px_36px_-10px_#0009,inset_0_0_0_1px_var(--line),inset_0_1px_0_#ffffff40] backdrop-blur-2xl backdrop-saturate-150">
      <i aria-hidden className="absolute inset-y-1.5 left-1.5 rounded-full bg-accent shadow-[0_6px_16px_-6px_var(--accent)] transition-transform duration-[420ms] ease-[cubic-bezier(.3,1.35,.5,1)]" style={{ width: `calc((100% - 12px) / ${items.length})`, transform: `translateX(${at * 100}%)` }} />
      {items.map(({ id, Icon }) => {
        const on = ui.view === id
        return (
          <button key={id} type="button" aria-current={on ? 'page' : undefined} onClick={() => { ui.setView(id); ui.setSheet('peek') }} className={clsx('relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-tight transition duration-300 active:scale-90', on ? 'font-bold text-accent-ink' : 'font-semibold text-ink/75')}>
            <Icon size={21} strokeWidth={on ? 2.1 : 1.7} /><span className="max-w-full truncate">{t(`nav.short.${id}`)}</span>
          </button>
        )
      })}
    </nav>
  )
}

function Mobile() {
  const ui = useUI(), View = VIEWS[ui.view], onMap = ui.view === 'map'
  return (
    <div className="relative h-full overflow-hidden bg-view">
      <main className={clsx('absolute inset-0', !onMap && 'pt-[68px]')}><div className="relative h-full"><View /></div></main>
      <header className="absolute inset-x-0 top-0 z-30 flex items-center gap-2 px-3 pt-3"><SearchBox className="flex-1" /><NoticeBell /><AccountMenu /></header>
      {!onMap && <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-view to-transparent" />}
      {(onMap || ui.sheet !== 'peek') && <Sheet />}
      <TabBar />
    </div>
  )
}

export function AppShell() {
  const desktop = useIsDesktop(), ui = useUI(), data = useData(), nav = useNavigation(), toast = useToast(), { t } = usePrefs().i18n
  const trip = data.trips.find((q) => q.id === ui.tripDrawerId), booking = data.motos.find((m) => m.id === ui.bookingId), station = data.allStations.find((s) => s.id === booking?.stationId)
  const reset = () => {
    data.loadScenario('baseline'); data.resetFilters(); nav.reset()
    ui.selectMoto('mt-2841'); ui.selectStation('st-12'); ui.selectHazard('hz-01'); ui.previewTrip(null); ui.setConfirmReset(false)
    toast('toast.dataReset')
  }
  return (
    <>
      {desktop ? <Desktop /> : <Mobile />}
      {trip && <TripDetails trip={trip} />}
      {booking && station && <BookingModal moto={booking} station={station} />}
      {ui.report?.stage === 'form' && <HazardForm at={ui.report.at} />}
      {ui.confirmReset && <Modal title={t('reset.title')} onClose={() => ui.setConfirmReset(false)} footer={<><Button onClick={() => ui.setConfirmReset(false)}>{t('action.cancel')}</Button><Button tone="accent" onClick={reset}>{t('reset.confirm')}</Button></>}><p className="leading-relaxed">{t('reset.body')}</p></Modal>}
      <Toasts />
    </>
  )
}

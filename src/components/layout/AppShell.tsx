import clsx from 'clsx'
import { ChevronUp, Map as MapIcon, MapPinned, Motorbike, Route, SlidersVertical, TriangleAlert, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNavigation } from '../../contexts/NavigationContext'
import { usePrefs } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import type { ViewId } from '../../types'
import { BookingModal } from '../fleet/BookingModal'
import { FleetView } from '../fleet/FleetView'
import { HazardForm } from '../hazards/HazardForm'
import { HazardsView } from '../hazards/HazardsView'
import { MapView } from '../map/MapView'
import { Roadbook } from '../map/Roadbook'
import { OpsView } from '../ops/OpsView'
import { StationsView } from '../stations/StationsView'
import { TripDetails } from '../trips/TripDetails'
import { TripsView } from '../trips/TripsView'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Marks'
import { Modal } from '../ui/Modal'
import { MotoPhoto } from '../ui/MotoPhoto'
import { SearchBox } from '../ui/SearchBox'
import { Toasts } from '../ui/Toasts'
import { AccountMenu, LanguageSelect, NoticeBell, ThemeToggle } from './HeaderControls'
import { MotoDeck } from './MotoDeck'
import { SheetBody } from './SheetBody'

const NAV: { id: ViewId; Icon: LucideIcon }[] = [{ id: 'map', Icon: MapIcon }, { id: 'stations', Icon: MapPinned }, { id: 'fleet', Icon: Motorbike }, { id: 'hazards', Icon: TriangleAlert }, { id: 'trips', Icon: Route }]
const useNavItems = () => { const { mode } = usePrefs(); return mode === 'ops' ? [...NAV, { id: 'ops' as ViewId, Icon: SlidersVertical }] : NAV }
const VIEWS = { map: MapView, stations: StationsView, fleet: FleetView, hazards: HazardsView, trips: TripsView, ops: OpsView }

function Rail() {
  const ui = useUI(), { t } = usePrefs().i18n, items = useNavItems()
  return (
    <nav aria-label={t('nav.aria')} className="flex w-[92px] shrink-0 flex-col items-center gap-1 bg-rail px-2 pt-4 text-white">
      <button type="button" aria-label="RoamMoto" onClick={() => ui.setView('map')} className="mb-4 rounded-xl p-1"><Logo compact /></button>
      {items.map(({ id, Icon }) => {
        const on = ui.view === id
        return <button key={id} type="button" aria-current={on ? 'page' : undefined} title={t(`nav.${id}`)} onClick={() => ui.setView(id)} className={clsx('flex h-[62px] w-full flex-col items-center justify-center gap-1 rounded-xl text-[13.500px] font-semibold transition', on ? 'bg-amber text-amber-ink' : 'text-white/85 hover:bg-white/12 hover:text-white')}><Icon size={22} strokeWidth={1.9} />{t(`nav.short.${id}`)}</button>
      })}
    </nav>
  )
}

/** Motos and bays free right now, under the active filters. */
function Totals() {
  const { stations } = useData(), { t } = usePrefs().i18n
  return <p className="tnum mr-auto ml-3 truncate text-muted">{t('station.motosCount', { count: stations.reduce((a, s) => a + s.available, 0) })} · {t('station.spotsCount', { count: stations.reduce((a, s) => a + s.spots, 0) })}</p>
}

function Desktop() {
  const ui = useUI(), View = VIEWS[ui.view], onMap = ui.view === 'map'
  return (
    <div className="flex h-full bg-backdrop">
      <Rail />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative z-30 flex h-[68px] shrink-0 items-center gap-2 px-4"><SearchBox className="w-[min(440px,45%)]" /><Totals /><LanguageSelect /><ThemeToggle /><NoticeBell /><span className="ml-1.5"><AccountMenu /></span></header>
        <div className="flex min-h-0 flex-1 gap-3 px-4 pb-4">
          <main className="relative min-w-0 flex-1 overflow-hidden rounded-3xl bg-panel"><View /></main>
          {onMap && <Roadbook />}
        </div>
        <MotoDeck slim={!onMap} />
      </div>
    </div>
  )
}

/** Sheet handle plus the floating navigation bar it sits behind. */
const PEEK = 156
function Sheet() {
  const ui = useUI(), data = useData(), { t } = usePrefs().i18n, moto = data.motos.find((m) => m.id === ui.motoId)!
  const [dy, setDy] = useState<number | null>(null), start = useRef(0)
  const order = ['peek', 'half', 'full'] as const, height = { peek: PEEK, half: innerHeight * 0.62, full: innerHeight - 76 }[ui.sheet]
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => { if (ui.sheet === 'peek') body.current?.scrollTo(0, 0) }, [ui.sheet])
  const end = () => {
    if (dy === null) return
    const i = order.indexOf(ui.sheet)
    if (Math.abs(dy) < 8) ui.setSheet(ui.sheet === 'peek' ? 'half' : 'peek'); else ui.setSheet(order[Math.min(2, Math.max(0, i + (dy < 0 ? 1 : -1)))])
    setDy(null)
  }
  return (
    <section aria-label={t('panel.aria')} className={clsx('absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[640px] flex-col rounded-t-3xl bg-panel pb-[84px] shadow-[0_-8px_30px_#0003]', dy === null && 'transition-[height] duration-300 ease-out')} style={{ height: Math.max(PEEK, Math.min(innerHeight - 76, height - (dy ?? 0))) }}>
      <button type="button" aria-expanded={ui.sheet !== 'peek'} aria-label={t('panel.toggle')} className="relative flex h-[72px] w-full shrink-0 touch-none items-center justify-between gap-3 px-5 pt-2 text-left"
        onPointerDown={(e) => { start.current = e.clientY; setDy(0); e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={(e) => dy !== null && setDy(e.clientY - start.current)} onPointerUp={end} onPointerCancel={() => setDy(null)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ui.setSheet(ui.sheet === 'peek' ? 'half' : 'peek') } }}>
        <i className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-muted/50" />
        <MotoPhoto model={moto.model} className={clsx('h-11 w-16 shrink-0 transition', ui.sheet !== 'peek' && 'hidden')} />
        <span className="min-w-0 flex-1"><span className="block truncate font-sign text-[22px] leading-tight font-semibold">{moto.model}</span><span className="tnum block truncate text-[14px] text-muted">{t('moto.code', { code: moto.code })} · {t(`moto.status.${moto.status}`)}</span></span>
        <ChevronUp size={22} className={clsx('shrink-0 transition', ui.sheet !== 'peek' && 'rotate-180')} />
      </button>
      <div ref={body} inert={ui.sheet === 'peek'} className={clsx('no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pt-2', ui.sheet === 'peek' && dy === null && 'opacity-0')}><SheetBody /></div>
    </section>
  )
}

/** Floating bar: icons only, the current place opens up into a yellow plate with its name. */
function BottomBar() {
  const ui = useUI(), { t } = usePrefs().i18n, items = useNavItems()
  return (
    <nav aria-label={t('nav.aria')} className="absolute inset-x-3 bottom-3 z-30 mx-auto flex h-[60px] max-w-[460px] items-center gap-1 rounded-[20px] bg-rail p-1.5 text-white shadow-[0_10px_28px_-6px_#00140ccc,inset_0_0_0_1px_#ffffff1f]">
      {items.map(({ id, Icon }) => {
        const on = ui.view === id
        return (
          <button key={id} type="button" aria-label={t(`nav.${id}`)} aria-current={on ? 'page' : undefined} onClick={() => { ui.setView(id); ui.setSheet('peek') }} className={clsx('flex h-12 min-w-11 items-center justify-center gap-2 rounded-[14px] transition-[flex-grow,background-color] duration-300', on ? 'grow-[2.6] basis-0 bg-amber px-3 text-amber-ink' : 'grow basis-0 text-white/90 active:bg-white/15')}>
            <Icon size={22} strokeWidth={on ? 2.2 : 1.9} className="shrink-0" />{on && <span className="animate-fade truncate font-sign text-[19px] leading-none font-semibold">{t(`nav.short.${id}`)}</span>}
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
      <header className="absolute inset-x-0 top-0 z-30 flex items-center gap-2 px-3 pt-3"><SearchBox className={clsx('flex-1 rounded-xl', onMap && 'shadow-lg')} /><NoticeBell /><AccountMenu /></header>
      {(onMap || ui.sheet !== 'peek') && <Sheet />}
      <BottomBar />
    </div>
  )
}

export function AppShell() {
  const desktop = useIsDesktop(), ui = useUI(), data = useData(), nav = useNavigation(), toast = useToast(), { t } = usePrefs().i18n
  const trip = data.trips.find((q) => q.id === ui.tripDrawerId), booking = data.motos.find((m) => m.id === ui.bookingId), station = data.allStations.find((s) => s.id === booking?.stationId)
  const reset = () => {
    data.loadScenario('baseline'); data.resetFilters(); nav.reset()
    ui.selectMoto('mt-2841'); ui.selectStation(null); ui.selectHazard('hz-01'); ui.previewTrip(null); ui.setConfirmReset(false)
    toast('toast.dataReset')
  }
  return (
    <>
      {desktop ? <Desktop /> : <Mobile />}
      {trip && <TripDetails trip={trip} />}
      {booking && station && <BookingModal moto={booking} station={station} />}
      {ui.report?.stage === 'form' && <HazardForm at={ui.report.at} />}
      {ui.confirmReset && <Modal title={t('reset.title')} onClose={() => ui.setConfirmReset(false)} footer={<><Button onClick={() => ui.setConfirmReset(false)}>{t('action.cancel')}</Button><Button tone="amber" onClick={reset}>{t('reset.confirm')}</Button></>}><p className="leading-relaxed">{t('reset.body')}</p></Modal>}
      <Toasts />
    </>
  )
}

import clsx from 'clsx'
import { ChevronDown, Flag } from 'lucide-react'
import type { ReactNode } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNavigation, useStationDistances } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useUI } from '../../contexts/UIContext'
import { toMeters } from '../../utils/network'
import { ElevationProfile } from '../ui/RouteGraphics'
import { HazardSign, MotoGlyph } from '../ui/Marks'
import { HazardCard, HazardDetails } from './HazardCard'
import { RoutePlayer } from './RoutePlayer'
import { StationCard } from './StationCard'

/** One roadbook line: distance, the road with its mark, and the note. */
function Row({ dist, mark, done, first, last, children }: { dist: string; mark: ReactNode; done?: boolean; first?: boolean; last?: boolean; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[54px_38px_minmax(0,1fr)]">
      <span className={clsx('figure pt-3 text-right text-[18px] leading-none', done && 'text-muted')}>{dist}</span>
      <span className="relative flex justify-center" aria-hidden>
        <i className={clsx('absolute w-[7px]', done ? 'bg-track' : 'bg-amber', first ? 'top-5' : 'top-0', last ? 'h-5' : 'bottom-0')} />
        <span className="relative mt-1.5 grid h-8 place-items-center">{mark}</span>
      </span>
      <div className={clsx('min-w-0 pt-2 pb-4 pl-1', done && 'text-muted')}>{children}</div>
    </li>
  )
}
const Dot = ({ done }: { done?: boolean }) => <i className={clsx('size-4 rounded-full border-[4px] bg-surface', done ? 'border-track' : 'border-ink')} />

function JourneyBook() {
  const nav = useNavigation(), i18n = useI18n(), { t } = i18n, ui = useUI(), data = useData(), path = nav.path!
  const origin = nav.riding && data.allStations.find((s) => s.id === data.rental?.originId)
  const passed = nav.onRoute.filter((h) => h.s <= nav.s), ahead = nav.onRoute.filter((h) => h.s > nav.s)
  const hazard = ({ hazard: h, s }: (typeof nav.onRoute)[number], done: boolean) => {
    const open = ui.hazardId === h.id
    return (
      <Row key={h.id} done={done} dist={done ? '' : i18n.distance(toMeters(s - nav.s))} mark={<span className={done ? 'opacity-50' : ''}><HazardSign kind={h.kind} size={34} /></span>}>
        <button type="button" aria-expanded={open} onClick={() => ui.selectHazard(open ? null : h.id)} className="flex min-h-7 w-full items-center justify-between gap-2 rounded-lg text-left text-[16px] leading-tight font-semibold">{t(`hazard.${h.kind}`)}<ChevronDown size={18} className={clsx('shrink-0 transition', open && 'rotate-180')} /></button>
        {open && <div className="mt-1.5 text-ink"><HazardDetails hazard={h} ahead={!done} /></div>}
      </Row>
    )
  }
  return (
    <>
      <RoutePlayer className="shrink-0" />
      <h2 className="mt-4 mb-1 px-1 text-[20px]">{t('book.title')}</h2>
      <ol className="thin-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pr-1">
        <Row first done dist="" mark={<Dot done />}><p className="pt-0.5">{t('book.start')}{origin ? `, ${origin.name}` : ''}</p></Row>
        {passed.map((h) => hazard(h, true))}
        <Row dist="" mark={<span className="grid size-8 place-items-center rounded-full bg-ink text-surface"><MotoGlyph size={20} /></span>}><p className="pt-0.5 font-semibold">{t('map.you')}</p>{ahead.length === 0 && <p className="text-[14px] text-muted">{t('book.clear')}</p>}</Row>
        {ahead.map((h) => hazard(h, false))}
        <Row last dist={i18n.distance(nav.remaining)} mark={<span className="grid size-8 place-items-center rounded-lg bg-sign text-white"><Flag size={17} /></span>}><button type="button" onClick={() => { ui.selectHazard(null); ui.selectStation(nav.dest!.id) }} className="pt-0.5 text-left font-semibold underline decoration-track underline-offset-3 hover:decoration-ink">{nav.dest?.name}</button></Row>
      </ol>
      <div className="shrink-0 border-t border-line pt-3"><ElevationProfile path={path} progress={nav.s} marks={nav.onRoute.map((h) => ({ s: h.s, id: h.hazard.id }))} height={52} /></div>
    </>
  )
}

function Nearby() {
  const i18n = useI18n(), { t } = i18n, data = useData(), ui = useUI(), far = useStationDistances()
  const list = [...data.stations].sort((a, b) => far.get(a.id)!.meters - far.get(b.id)!.meters).slice(0, 8)
  return (
    <>
      <div className="px-1 pt-1"><h2 className="text-[26px] leading-tight">{t('book.emptyTitle')}</h2><p className="mt-1 text-muted">{t('book.empty')}</p></div>
      <h3 className="mt-5 mb-1 px-1 text-[20px]">{t('book.near')}</h3>
      <ul className="thin-scroll min-h-0 flex-1 overflow-y-auto">
        {list.map((s) => <li key={s.id}><button type="button" onClick={() => { ui.selectStation(s.id); ui.focusOn(s) }} className="tnum flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-raised"><span className="figure w-16 shrink-0 text-right text-[18px]">{i18n.distance(far.get(s.id)!.meters)}</span><span className="min-w-0"><span className="block truncate font-semibold">{s.name}</span><span className="block text-[13.500px] text-muted">{t('station.motosCount', { count: s.available })} · {t('station.spotsCount', { count: s.spots })}</span></span></button></li>)}
      </ul>
    </>
  )
}

/** Right column of the map: the roadbook, or whatever sign the rider tapped. */
export function Roadbook() {
  const ui = useUI(), data = useData(), nav = useNavigation(), { t } = useI18n()
  const station = data.allStations.find((s) => s.id === ui.stationId), hazard = data.hazards.find((h) => h.id === ui.hazardId && h.status === 'active')
  const loose = hazard && !nav.onRoute.some((h) => h.hazard.id === hazard.id)
  return (
    <aside aria-label={t('book.title')} className="flex w-[352px] shrink-0 flex-col rounded-3xl bg-surface p-3">
      {station ? <StationCard key={station.id} station={station} className="flex-1" /> : loose ? <HazardCard key={hazard.id} hazard={hazard} className="p-2!" /> : nav.journey && nav.path ? <JourneyBook /> : <Nearby />}
    </aside>
  )
}

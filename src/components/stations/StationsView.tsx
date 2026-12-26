import clsx from 'clsx'
import { CircleParking, Coffee, Columns3, Footprints, HardHat, Motorbike, Navigation, RefreshCw, Star, Umbrella, Wrench, X, Zap, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNavigation, useStationDistances } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import type { Amenity, StationInfo, Zone } from '../../types'
import { stationMatches } from '../../utils/filters'
import { AvailabilityFilter, CategoryChips } from '../layout/FilterPanel'
import { ViewFrame } from '../layout/ViewFrame'
import { StationPill } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { Chip, EmptyState, Select, SkeletonList } from '../ui/Fields'

const amenityIcons: Record<Amenity, LucideIcon> = { charger: Zap, helmets: HardHat, workshop: Wrench, cafe: Coffee, covered: Umbrella }
type Sort = 'near' | 'motos' | 'spots' | 'high'

export function StationsView() {
  const i18n = useI18n(), { t } = i18n, data = useData(), nav = useNavigation(), ui = useUI(), toast = useToast(), far = useStationDistances()
  const [loading, reload] = useSimulatedLoad('stations'), [zone, setZone] = useState<Zone | 'all'>('all'), [sort, setSort] = useState<Sort>('near'), [compare, setCompare] = useState<string[]>([])
  const list = data.stations.filter((s) => (zone === 'all' || s.zone === zone) && stationMatches(s, data.filters, data.favorites))
    .sort((a, b) => (sort === 'near' ? far.get(a.id)!.meters - far.get(b.id)!.meters : sort === 'motos' ? b.available - a.available : sort === 'spots' ? b.spots - a.spots : b.elevation - a.elevation))
  const open = (s: StationInfo) => { ui.selectStation(s.id); ui.previewTrip(null); ui.setView('map'); ui.focusOn(s) }
  const go = (s: StationInfo) => { if (nav.planTo(s)) toast('toast.routeSet', { station: s.name }); open(s) }
  const picked = compare.map((id) => data.allStations.find((s) => s.id === id)!)
  const best = (vals: number[], low?: boolean) => (low ? Math.min(...vals) : Math.max(...vals))
  const metrics: { label: string; get: (s: StationInfo) => number; show: (v: number) => string; low?: boolean }[] = [
    { label: t('station.motos'), get: (s) => s.available, show: String }, { label: t('station.parking'), get: (s) => s.spots, show: String },
    { label: t('station.distance'), get: (s) => far.get(s.id)!.meters, show: i18n.distance, low: true }, { label: t('station.walk'), get: (s) => far.get(s.id)!.walk, show: i18n.minutes, low: true },
    { label: t('station.altitude'), get: (s) => s.elevation, show: (v) => `${i18n.n(v)} m` },
  ]

  return (
    <ViewFrame title={t('nav.stations')} subtitle={t('station.summary', { count: list.length, motos: list.reduce((a, s) => a + s.available, 0) })} actions={<Button icon={<RefreshCw size={17} className={loading ? 'animate-spin' : ''} />} onClick={reload}>{t('action.refresh')}</Button>}
      filters={<>
        <Select label={t('filter.zone')} value={zone} onChange={setZone} options={(['all', 'city', 'coast', 'ridge'] as const).map((z) => ({ value: z, label: t(`zone.${z}`) }))} />
        <Select label={t('filter.sort')} value={sort} onChange={setSort} options={(['near', 'motos', 'spots', 'high'] as const).map((z) => ({ value: z, label: t(`station.sort.${z}`) }))} />
        <div className="w-[270px] max-w-full"><AvailabilityFilter /></div>
        <Chip active={data.filters.favoritesOnly} onClick={() => data.patchFilters({ favoritesOnly: !data.filters.favoritesOnly })}><Star size={16} />{t('filter.favorites')}</Chip><CategoryChips />
      </>}>
      {picked.length > 0 && (
        <section aria-label={t('station.compare')} className="mb-5 animate-rise rounded-[30px] bg-plate p-5 text-white">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-[18px]">{t('station.compare')}</h2><button type="button" onClick={() => setCompare([])} className="h-9 rounded-full bg-plate-pill px-4 text-[14px] hover:brightness-125">{t('action.clear')}</button></div>
          <div className="overflow-x-auto"><table className="tnum w-full min-w-[440px] text-left text-[15px]">
            <thead><tr><th className="w-32" />{picked.map((s) => <th key={s.id} className="py-1 pr-3 font-semibold"><span className="flex items-center gap-1.5">{s.name}<button type="button" aria-label={t('station.uncompare', { station: s.name })} onClick={() => setCompare(compare.filter((c) => c !== s.id))} className="grid size-7 place-items-center rounded-full hover:bg-plate-pill"><X size={14} /></button></span></th>)}</tr></thead>
            <tbody>{metrics.map((m) => { const vals = picked.map(m.get), top = best(vals, m.low); return <tr key={m.label} className="border-t border-white/15"><th className="py-2 font-medium text-plate-muted">{m.label}</th>{vals.map((v, i) => <td key={i} className={clsx('py-2', picked.length > 1 && v === top && 'font-bold underline decoration-2 underline-offset-4')}>{m.show(v)}</td>)}</tr> })}</tbody>
          </table></div>
          {picked.length === 1 && <p className="mt-2 text-[14px] text-plate-muted">{t('station.compareHint')}</p>}
        </section>
      )}
      {loading ? <SkeletonList rows={6} height={104} /> : list.length === 0 ? <EmptyState title={t('station.emptyTitle')} hint={t('empty.hint')} action={<Button tone="ink" onClick={() => { data.resetFilters(); setZone('all') }}>{t('filter.clear')}</Button>} /> : (
        <ul className="grid gap-2">
          {list.map((s) => {
            const d = far.get(s.id)!, fav = data.favorites.includes(s.id), on = compare.includes(s.id)
            return (
              <li key={s.id} className="flex animate-fade flex-wrap items-center gap-x-5 gap-y-3 rounded-[28px] bg-surface py-4 pr-4 pl-6">
                <button type="button" onClick={() => open(s)} className="min-w-[190px] flex-[2] text-left"><span className="block text-[18px] leading-tight"><span className="tnum text-muted">#{String(s.code).padStart(2, '0')}</span> {s.name}</span><span className="mt-1 block text-[14px] text-muted">{i18n.text(s.landmark)}</span><span className="mt-2 flex gap-2 text-muted">{s.amenities.map((a) => { const Icon = amenityIcons[a]; return <span key={a} role="img" title={t(`amenity.${a}`)} aria-label={t(`amenity.${a}`)}><Icon size={16} strokeWidth={1.8} /></span> })}</span></button>
                <div className="w-36 flex-1"><StationPill status={s.status} />
                  <div className="mt-2.5 flex h-1.5 gap-0.5" role="img" aria-label={`${t('station.motosCount', { count: s.available })}, ${t('station.spotsCount', { count: s.spots })}`}>{Array.from({ length: s.capacity }, (_, i) => <i key={i} className={clsx('flex-1 rounded-full', i < s.available ? 'bg-accent' : i < s.docked ? 'bg-muted' : 'bg-track')} />)}</div>
                  <p className="tnum mt-2 flex gap-4 text-[14px]"><span className="flex items-center gap-1.5"><Motorbike size={16} />{s.available}</span><span className="flex items-center gap-1.5"><CircleParking size={16} />{s.spots}</span></p></div>
                <p className="tnum min-w-24 flex-1 text-[16px]">{i18n.distance(d.meters)}<span className="flex items-center gap-1 text-[14px] text-muted"><Footprints size={14} />{i18n.minutes(d.walk)}</span></p>
                <div className="flex gap-1.5">
                  <IconButton label={t(fav ? 'action.unfavorite' : 'action.favorite')} aria-pressed={fav} onClick={() => data.toggleFavorite(s.id)}><Star size={18} className={fav ? 'fill-accent text-accent' : ''} /></IconButton>
                  <IconButton label={t('station.addCompare')} aria-pressed={on} tone={on ? 'ink' : 'plain'} disabled={!on && compare.length === 3} onClick={() => setCompare(on ? compare.filter((c) => c !== s.id) : [...compare, s.id])}><Columns3 size={18} /></IconButton>
                  <IconButton label={t('station.routeHere')} tone="accent" onClick={() => go(s)}><Navigation size={18} /></IconButton>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </ViewFrame>
  )
}

import clsx from 'clsx'
import { BatteryMedium, Fuel, MapPin, Star } from 'lucide-react'
import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useUI } from '../../contexts/UIContext'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { stationById } from '../../mocks/stations'
import { motoMatches } from '../../utils/filters'
import { rangeKm } from '../../utils/stations'
import { CategoryChips } from '../layout/FilterPanel'
import { ViewFrame } from '../layout/ViewFrame'
import { MotoPill } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { Chip, EmptyState, Select, SkeletonList } from '../ui/Fields'
import { MotoArt } from '../ui/MotoArt'

type Sort = 'range' | 'price' | 'code'
const GRID = 'grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-2.5'

export function FleetView() {
  const i18n = useI18n(), { t } = i18n, data = useData(), ui = useUI()
  const [loading] = useSimulatedLoad('fleet'), [sort, setSort] = useState<Sort>('range'), [ready, setReady] = useState(false)
  const list = data.motos.filter((m) => motoMatches(m, data.filters, data.favorites) && (!ready || m.status === 'available')).sort((a, b) => (sort === 'range' ? rangeKm(b) - rangeKm(a) : sort === 'price' ? a.ratePerMin - b.ratePerMin : a.code - b.code))
  return (
    <ViewFrame title={t('nav.fleet')} subtitle={t('fleet.summary', { count: list.length, ready: list.filter((m) => m.status === 'available').length })}
      filters={<>
        <CategoryChips /><Chip active={ready} onClick={() => setReady(!ready)}>{t('fleet.readyOnly')}</Chip>
        <Chip active={data.filters.favoritesOnly} onClick={() => data.patchFilters({ favoritesOnly: !data.filters.favoritesOnly })}><Star size={16} />{t('filter.favorites')}</Chip>
        <Select label={t('filter.sort')} value={sort} onChange={setSort} options={(['range', 'price', 'code'] as const).map((s) => ({ value: s, label: t(`fleet.sort.${s}`) }))} />
        <label className="tnum flex h-10 items-center gap-3 rounded-full bg-surface px-4 text-[14px] font-semibold shadow-[inset_0_0_0_1px_var(--line)]">{t('fleet.minRange', { km: data.filters.minRange })}<input type="range" min={0} max={400} step={20} value={data.filters.minRange} onChange={(e) => data.patchFilters({ minRange: +e.target.value })} className="w-28 accent-[#d08a1c]" /></label>
      </>}>
      {loading ? <SkeletonList rows={8} height={290} grid={GRID} /> : list.length === 0 ? <EmptyState title={t('fleet.emptyTitle')} hint={t('empty.hint')} action={<Button tone="ink" onClick={() => { data.resetFilters(); setReady(false) }}>{t('filter.clear')}</Button>} /> : (
        <ul className={GRID}>
          {list.map((m) => {
            const on = ui.motoId === m.id, fav = data.favorites.includes(m.id), E = m.power === 'electric' ? BatteryMedium : Fuel
            return (
              <li key={m.id} className={clsx('relative animate-fade overflow-hidden rounded-[30px] bg-surface transition', on && 'shadow-[inset_0_0_0_2.5px_var(--amber)]')}>
                <button type="button" aria-pressed={on} onClick={() => { ui.selectMoto(m.id); ui.setSheet('half') }} className="block w-full text-left">
                  <span className="block h-[156px] overflow-hidden px-3 pt-5 dark:bg-[radial-gradient(ellipse_52%_60%_at_50%_50%,#646973,transparent)]" style={{ maskImage: 'linear-gradient(#000 70%, transparent)' }}><MotoArt category={m.category} paint={m.paint} electric={m.power === 'electric'} className="mx-auto h-[196px] w-auto dark:brightness-125" /></span>
                  <span className="block px-5 pb-5">
                    <span className="flex items-baseline justify-between gap-2"><span className="truncate text-[19px]">{m.model}</span><span className="tnum text-[14px] text-muted">#{m.code}</span></span>
                    <span className="block truncate text-[14px] text-muted">{t(`category.${m.category}`)}, {m.engine}</span>
                    <span className="tnum mt-3 flex items-center justify-between text-[14.500px]"><span className="flex items-center gap-1.5"><E size={16} />{i18n.n(rangeKm(m))} km</span><span>{i18n.money(m.ratePerMin)}/min</span></span>
                    <span className="mt-3 flex items-center justify-between gap-2"><MotoPill status={m.status} />{m.stationId && <span className="flex min-w-0 items-center gap-1 text-[13px] text-muted"><MapPin size={13} className="shrink-0" /><span className="truncate">{stationById.get(m.stationId)!.name}</span></span>}</span>
                  </span>
                </button>
                <IconButton className="absolute! top-3 right-3 size-10!" label={t(fav ? 'action.unfavorite' : 'action.favorite')} aria-pressed={fav} onClick={() => data.toggleFavorite(m.id)}><Star size={17} className={fav ? 'fill-amber text-amber' : ''} /></IconButton>
              </li>
            )
          })}
        </ul>
      )}
    </ViewFrame>
  )
}

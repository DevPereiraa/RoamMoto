import { Map as MapIcon } from 'lucide-react'
import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useUI } from '../../contexts/UIContext'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { stationById } from '../../mocks/stations'
import type { Category } from '../../types'
import { CATEGORIES } from '../layout/FilterPanel'
import { ViewFrame } from '../layout/ViewFrame'
import { Pill } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { EmptyState, Select, SkeletonList } from '../ui/Fields'
import { RouteThumb } from '../ui/RouteGraphics'
import { useShowTrip } from './TripDetails'

export function TripsView() {
  const i18n = useI18n(), { t } = i18n, data = useData(), ui = useUI(), show = useShowTrip()
  const [loading] = useSimulatedLoad('trips'), [period, setPeriod] = useState<'all' | '7' | '30'>('all'), [cat, setCat] = useState<Category | 'all'>('all'), [sort, setSort] = useState<'recent' | 'longest' | 'cost'>('recent')
  const motoOf = (id: string) => data.motos.find((m) => m.id === id)!
  const list = data.trips.filter((q) => (period === 'all' || Date.now() - +new Date(q.startedAt) < +period * 86400000) && (cat === 'all' || motoOf(q.motoId).category === cat)).sort((a, b) => (sort === 'longest' ? b.distanceM - a.distanceM : sort === 'cost' ? b.cost - a.cost : +new Date(b.startedAt) - +new Date(a.startedAt)))
  const sum = (k: 'distanceM' | 'durationMin' | 'cost') => list.reduce((a, q) => a + q[k], 0)
  return (
    <ViewFrame title={t('nav.trips')} subtitle={t('trip.summary', { count: list.length, distance: i18n.distance(sum('distanceM')), time: i18n.minutes(sum('durationMin')), cost: i18n.money(sum('cost')) })}
      filters={<>
        <Select label={t('trip.period')} value={period} onChange={setPeriod} options={(['all', '7', '30'] as const).map((v) => ({ value: v, label: t(`trip.period.${v}`) }))} />
        <Select label={t('filter.category')} value={cat} onChange={setCat} options={[{ value: 'all' as const, label: t('trip.allMotos') }, ...CATEGORIES.map((c) => ({ value: c, label: t(`category.${c}`) }))]} />
        <Select label={t('filter.sort')} value={sort} onChange={setSort} options={(['recent', 'longest', 'cost'] as const).map((v) => ({ value: v, label: t(`trip.sort.${v}`) }))} /></>}>
      {loading ? <SkeletonList rows={5} height={132} /> : list.length === 0 ? <EmptyState title={t('trip.emptyTitle')} hint={t('empty.hint')} action={<Button tone="ink" onClick={() => { setPeriod('all'); setCat('all') }}>{t('filter.clear')}</Button>} /> : (
        <ul className="grid gap-2">
          {list.map((q) => {
            const m = motoOf(q.motoId)
            return (
              <li key={q.id} className="flex animate-fade items-stretch overflow-hidden rounded-[28px] bg-surface">
                <RouteThumb legs={q.legs} ratio={1.2} className="w-[104px] shrink-0 self-stretch bg-plate sm:w-[158px]" />
                <button type="button" onClick={() => ui.openTrip(q.id)} className="tnum min-w-0 flex-1 py-4 pl-5 text-left">
                  <span className="flex flex-wrap items-center gap-2 text-[14px] text-muted">{i18n.day(q.startedAt)}, {i18n.time(q.startedAt)}{q.fresh && <Pill tone="accent">{t('trip.new')}</Pill>}</span>
                  <span className="mt-1 block text-[18px] leading-tight">{stationById.get(q.fromId)!.name} → {stationById.get(q.toId)!.name}</span>
                  <span className="mt-1 block truncate text-[14px] text-muted">{m.model} #{m.code}</span>
                  <span className="mt-2 flex flex-wrap gap-x-5 text-[15px]"><span>{i18n.distance(q.distanceM)}</span><span>{i18n.minutes(q.durationMin)}</span><span>{i18n.money(q.cost)}</span></span>
                </button>
                <span className="grid place-items-center px-4"><IconButton label={t('trip.showOnMap')} onClick={() => show(q)}><MapIcon size={18} /></IconButton></span>
              </li>
            )
          })}
        </ul>
      )}
    </ViewFrame>
  )
}

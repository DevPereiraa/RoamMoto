import clsx from 'clsx'
import { Check, MapPin, Plus, RotateCcw, ThumbsUp, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNavigation } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import type { Hazard, Zone } from '../../types'
import { hazardZone, roadName } from '../../utils/places'
import { locate } from '../../utils/network'
import { SeverityChips } from '../layout/FilterPanel'
import { ViewFrame } from '../layout/ViewFrame'
import { Pill, SeverityMark } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { EmptyState, Segmented, Select, SkeletonList } from '../ui/Fields'
import { HazardSign } from '../ui/Marks'

type Scope = 'active' | 'route' | 'mine' | 'resolved'
export function HazardsView() {
  const i18n = useI18n(), { t } = i18n, data = useData(), nav = useNavigation(), ui = useUI(), toast = useToast()
  const [loading] = useSimulatedLoad('hazards'), [scope, setScope] = useState<Scope>('active'), [zone, setZone] = useState<Zone | 'all'>('all')
  const route = new Set(nav.onRoute.filter((o) => o.s > nav.s).map((o) => o.hazard.id)), rank = { high: 0, medium: 1, low: 2 }
  const inScope = (h: Hazard) => (scope === 'mine' ? h.mine : scope === 'resolved' ? h.status === 'resolved' : h.status === 'active' && (scope !== 'route' || route.has(h.id)))
  const list = data.hazards.filter((h) => inScope(h) && (zone === 'all' || hazardZone(h) === zone) && (!data.filters.severities.length || data.filters.severities.includes(h.severity))).sort((a, b) => rank[a.severity] - rank[b.severity] || +new Date(b.reportedAt) - +new Date(a.reportedAt))
  const report = () => { ui.setView('map'); ui.setReport({ stage: 'pick' }) }
  const toggle = (h: Hazard) => { data.toggleHazard(h.id); toast(h.status === 'active' ? 'toast.hazardResolved' : 'toast.hazardReopened', { kind: h.kind }) }
  return (
    <ViewFrame title={t('nav.hazards')} subtitle={t('hazard.summary', { count: data.hazards.filter((h) => h.status === 'active').length, route: route.size })} actions={<Button tone="accent" icon={<Plus size={18} />} onClick={report}>{t('hazard.report')}</Button>}
      filters={<><div className="w-[430px] max-w-full overflow-x-auto"><Segmented label={t('hazard.scope')} value={scope} onChange={setScope} options={(['active', 'route', 'mine', 'resolved'] as const).map((v) => ({ value: v, label: t(`hazard.scope.${v}`) }))} /></div>
        <Select label={t('filter.zone')} value={zone} onChange={setZone} options={(['all', 'city', 'coast', 'ridge'] as const).map((z) => ({ value: z, label: t(`zone.${z}`) }))} /><SeverityChips /></>}>
      {loading ? <SkeletonList rows={5} height={120} /> : list.length === 0 ? <EmptyState title={t(scope === 'mine' ? 'hazard.emptyMine' : 'hazard.emptyTitle')} hint={t(scope === 'mine' ? 'hazard.emptyMineHint' : 'empty.hint')} action={<Button tone="ink" onClick={() => { if (scope === 'mine') report(); else { data.resetFilters(); setScope('active'); setZone('all') } }}>{t(scope === 'mine' ? 'hazard.report' : 'filter.clear')}</Button>} /> : (
        <ul className="grid gap-2">
          {list.map((h) => (
            <li key={h.id} className={clsx('flex animate-fade flex-wrap items-center gap-x-5 gap-y-3 rounded-[28px] bg-surface py-4 pr-4 pl-5', h.status === 'resolved' && 'opacity-75')}>
              <HazardSign kind={h.kind} size={50} />
              <div className="min-w-[220px] flex-1">
                <h2 className="flex flex-wrap items-center gap-2 text-[18px]">{t(`hazard.${h.kind}`)}{route.has(h.id) && <Pill tone="accent">{t('hazard.onRoute')}</Pill>}{h.review === 'pending' && <Pill>{t('hazard.pending')}</Pill>}</h2>
                <p className="mt-0.5 text-[15px] leading-snug">{i18n.text(h.note) || t('hazard.noNote')}</p>
                <p className="mt-1.5 text-[14px] text-muted">{roadName(h.at.edge, t)} · {h.mine ? t('hazard.byYou') : h.reporter} · {i18n.ago(h.reportedAt)}</p>
              </div>
              <div className="w-24"><SeverityMark level={h.severity} /><p className="tnum mt-1 flex items-center gap-1.5 text-[14px] text-muted"><ThumbsUp size={14} />{h.confirmations}</p></div>
              <div className="flex gap-1.5">
                {h.mine && <IconButton label={t('hazard.delete')} onClick={() => { data.removeHazard(h.id); toast('toast.hazardDeleted', undefined, 'info') }}><Trash2 size={18} /></IconButton>}
                <IconButton label={t('hazard.showOnMap')} onClick={() => { ui.previewTrip(null); ui.selectStation(null); ui.selectHazard(h.id); ui.setView('map'); ui.focusOn({ ...locate(h.at), k: 1.4 }) }} disabled={h.status === 'resolved'}><MapPin size={18} /></IconButton>
                <Button icon={h.status === 'active' ? <Check size={17} /> : <RotateCcw size={16} />} onClick={() => toggle(h)}>{t(h.status === 'active' ? 'hazard.resolve' : 'hazard.reopen')}</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ViewFrame>
  )
}

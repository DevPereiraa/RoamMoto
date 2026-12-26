import clsx from 'clsx'
import { Check, CloudLightning, MapPin, RotateCcw, Sun, TrafficCone, X } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNavigation } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import type { ScenarioId, Zone } from '../../types'
import { locate } from '../../utils/network'
import { roadName } from '../../utils/places'
import { ViewFrame } from '../layout/ViewFrame'
import { MotoPill, SeverityMark } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { Select } from '../ui/Fields'
import { HazardSign } from '../ui/Marks'

const ZONES: Zone[] = ['city', 'coast', 'ridge']
const SCENARIOS: { id: ScenarioId; Icon: typeof Sun }[] = [{ id: 'baseline', Icon: Sun }, { id: 'storm', Icon: CloudLightning }, { id: 'rush', Icon: TrafficCone }]

export function OpsView() {
  const i18n = useI18n(), { t } = i18n, data = useData(), nav = useNavigation(), ui = useUI(), toast = useToast()
  const pending = data.hazards.filter((h) => h.review === 'pending' && h.status === 'active')
  const load = (id: ScenarioId) => { data.loadScenario(id); nav.reset(); ui.selectMoto('mt-2841'); ui.previewTrip(null); toast('toast.scenario', { name: t(`ops.scenario.${id}`) }) }
  const docked = data.motos.filter((m) => m.stationId)
  return (
    <ViewFrame title={t('ops.title')} subtitle={t('ops.subtitle')} actions={<Button icon={<RotateCcw size={17} />} onClick={() => ui.setConfirmReset(true)}>{t('account.resetData')}</Button>}>
      <section aria-label={t('ops.scenarios')} className="grid gap-2 sm:grid-cols-3">
        {SCENARIOS.map(({ id, Icon }) => { const on = data.scenario === id; return <button key={id} type="button" aria-pressed={on} onClick={() => load(id)} className={clsx('rounded-[28px] p-5 text-left transition', on ? 'bg-plate text-white' : 'bg-surface hover:bg-raised')}><Icon size={22} strokeWidth={1.7} className={on ? 'text-[#ffb84a]' : ''} /><span className="mt-3 block text-[18px]">{t(`ops.scenario.${id}`)}</span><span className={clsx('mt-0.5 block text-[14px] leading-snug', on ? 'text-plate-muted' : 'text-muted')}>{t(`ops.scenario.${id}.hint`)}</span></button> })}
      </section>

      <h2 className="mt-8 mb-3 text-[22px]">{t('ops.zones')}</h2>
      <div className="rounded-[28px] bg-surface px-6 py-2">
        {ZONES.map((z) => {
          const st = data.allStations.filter((s) => s.zone === z), cap = st.reduce((a, s) => a + s.capacity, 0), av = st.reduce((a, s) => a + s.available, 0), dk = st.reduce((a, s) => a + s.docked, 0), empty = st.filter((s) => s.available === 0)
          return (
            <div key={z} className="border-t border-line py-4 first:border-0">
              <div className="tnum flex flex-wrap justify-between gap-x-4"><h3 className="text-[17px]">{t(`zone.${z}`)}</h3><p className="text-[15px]">{t('ops.zoneLine', { motos: av, held: dk - av, spots: cap - dk })}</p></div>
              <div className="mt-2 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden><i className="bg-amber" style={{ width: `${(av / cap) * 100}%` }} /><i className="bg-muted" style={{ width: `${((dk - av) / cap) * 100}%` }} /><i className="flex-1 bg-track" /></div>
              {empty.length > 0 && <p className="mt-2 text-[14px] text-danger">{t('ops.emptyStations', { names: empty.map((s) => s.name).join(', ') })}</p>}
            </div>
          )
        })}
      </div>

      <h2 className="mt-8 mb-3 text-[22px]">{t('ops.queue')} <span className="tnum text-[16px] text-muted">{pending.length}</span></h2>
      {pending.length === 0 && <p className="rounded-[28px] bg-surface px-6 py-6 text-muted">{t('ops.queueEmpty')}</p>}
      <ul className="grid gap-2">
        {pending.map((h) => (
          <li key={h.id} className="flex flex-wrap items-center gap-4 rounded-[28px] bg-surface p-4">
            <HazardSign kind={h.kind} size={44} />
            <div className="min-w-[200px] flex-1"><p className="flex flex-wrap items-center gap-3 text-[17px]">{t(`hazard.${h.kind}`)}<SeverityMark level={h.severity} /></p><p className="text-[15px]">{i18n.text(h.note) || t('hazard.noNote')}</p><p className="text-[14px] text-muted">{roadName(h.at.edge, t)} · {i18n.ago(h.reportedAt)}</p></div>
            <div className="flex gap-1.5"><IconButton label={t('hazard.showOnMap')} onClick={() => { ui.selectStation(null); ui.selectHazard(h.id); ui.previewTrip(null); ui.setView('map'); ui.focusOn({ ...locate(h.at), k: 1.4 }) }}><MapPin size={18} /></IconButton><IconButton label={t('ops.dismiss')} onClick={() => { data.removeHazard(h.id); toast('toast.reportDismissed', undefined, 'info') }}><X size={18} /></IconButton><Button tone="amber" icon={<Check size={17} />} onClick={() => { data.confirmHazard(h.id); toast('toast.reportConfirmed', { kind: h.kind }) }}>{t('ops.confirm')}</Button></div>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 mb-1 text-[22px]">{t('ops.rebalance')}</h2>
      <p className="mb-3 text-muted">{t('ops.rebalanceHint')}</p>
      <ul className="rounded-[28px] bg-surface px-5 py-1">
        {docked.map((m) => {
          const held = m.status === 'reserved' || m.status === 'riding'
          return (
            <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-2.5 first:border-0">
              <p className="tnum min-w-[150px] flex-1">{m.model} <span className="text-muted">#{m.code}</span></p>
              <span className="w-32"><MotoPill status={m.status} /></span>
              <Select className="w-52 bg-raised!" label={t('ops.moveTo', { code: m.code })} value={m.stationId!} onChange={(id) => { if (held) return; data.transfer(m.id, id); toast('toast.moved', { code: m.code, station: data.allStations.find((s) => s.id === id)!.name }) }} options={data.allStations.filter((s) => s.id === m.stationId || (!held && s.spots > 0)).map((s) => ({ value: s.id, label: s.name }))} />
              <Button size="sm" className="w-40" disabled={held} onClick={() => data.setMaintenance(m.id, m.status !== 'maintenance')}>{t(m.status === 'maintenance' ? 'ops.release' : 'ops.hold')}</Button>
            </li>
          )
        })}
      </ul>
    </ViewFrame>
  )
}

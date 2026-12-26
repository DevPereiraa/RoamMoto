import clsx from 'clsx'
import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import type { HazardKind, RoadPos, Severity } from '../../types'
import { roadName } from '../../utils/places'
import { SEVERITIES } from '../layout/FilterPanel'
import { Button } from '../ui/Button'
import { Segmented } from '../ui/Fields'
import { HazardSign } from '../ui/Marks'
import { Modal } from '../ui/Modal'

const KINDS: HazardKind[] = ['rockfall', 'oil', 'gravel', 'roadwork', 'curve', 'flood', 'animals', 'wind', 'sand']
export function HazardForm({ at }: { at: RoadPos }) {
  const { t } = useI18n(), data = useData(), ui = useUI(), toast = useToast()
  const [kind, setKind] = useState<HazardKind>('gravel'), [severity, setSeverity] = useState<Severity>('medium'), [note, setNote] = useState('')
  const close = () => ui.setReport(null)
  const submit = () => { const h = data.reportHazard(kind, severity, at, note.trim()); ui.selectStation(null); ui.selectHazard(h.id); close(); toast('toast.hazardReported', { kind }) }
  return (
    <Modal title={t('hazard.report')} onClose={close} footer={<><Button onClick={() => ui.setReport({ stage: 'pick' })}>{t('hazard.movePoint')}</Button><Button tone="accent" onClick={submit}>{t('hazard.publish')}</Button></>}>
      <p className="mb-4 text-muted">{roadName(at.edge, t)}</p>
      <fieldset><legend className="mb-2 text-[14px] text-muted">{t('hazard.kind')}</legend>
        <div className="grid grid-cols-3 gap-2">{KINDS.map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)} className={clsx('flex flex-col items-center gap-1.5 rounded-[22px] px-1 py-3 text-center text-[14px] leading-tight transition', k === kind ? 'bg-ink text-panel' : 'bg-surface hover:bg-raised')}><HazardSign kind={k} size={36} />{t(`hazard.${k}`)}</button>)}</div>
      </fieldset>
      <p className="mt-5 mb-2 text-[14px] text-muted">{t('filter.severity')}</p>
      <Segmented label={t('filter.severity')} value={severity} onChange={setSeverity} options={SEVERITIES.map((s) => ({ value: s, label: t(`severity.${s}`) }))} />
      <label className="mt-5 block"><span className="mb-2 block text-[14px] text-muted">{t('hazard.note')}</span><textarea value={note} maxLength={180} rows={3} onChange={(e) => setNote(e.target.value)} placeholder={t('hazard.notePlaceholder')} className="w-full resize-none rounded-[22px] bg-surface px-4 py-3 text-[16px] text-ink placeholder:text-muted" /></label>
    </Modal>
  )
}

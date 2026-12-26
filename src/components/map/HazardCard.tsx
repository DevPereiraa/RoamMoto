import clsx from 'clsx'
import { Check, Split, X } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNavigation } from '../../contexts/NavigationContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import type { Hazard } from '../../types'
import { toMeters } from '../../utils/network'
import { SeverityMark } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { HazardSign } from '../ui/Marks'

/** Note, severity and what the rider can do about it. Shared by the roadbook row and the card. */
export function HazardDetails({ hazard, ahead }: { hazard: Hazard; ahead: boolean }) {
  const i18n = useI18n(), { t } = i18n, nav = useNavigation(), data = useData(), ui = useUI(), toast = useToast()
  return (
    <div className="animate-fade">
      <p className="text-[14.500px] leading-snug">{i18n.text(hazard.note) || t('hazard.noNote')}</p>
      <p className="my-2.5 flex justify-between gap-2 text-[13.500px] text-muted"><SeverityMark level={hazard.severity} /><span>{i18n.ago(hazard.reportedAt)}</span></p>
      <div className="flex flex-wrap gap-2">
        {ahead && <Button size="sm" tone="amber" className="flex-1 px-3!" icon={<Split size={16} />} onClick={() => { if (nav.detour(hazard)) ui.selectHazard(null) }}>{t('hazard.detour')}</Button>}
        <Button size="sm" className="flex-1 px-3!" icon={<Check size={16} />} onClick={() => { data.toggleHazard(hazard.id); ui.selectHazard(null); toast('toast.hazardResolved', { kind: hazard.kind }) }}>{t('hazard.resolve')}</Button>
      </div>
    </div>
  )
}

export function HazardCard({ hazard, className }: { hazard: Hazard; className?: string }) {
  const i18n = useI18n(), { t } = i18n, nav = useNavigation(), ui = useUI()
  const hit = nav.onRoute.find((h) => h.hazard.id === hazard.id), ahead = hit && hit.s > nav.s ? toMeters(hit.s - nav.s) : null
  return (
    <section aria-label={t(`hazard.${hazard.kind}`)} className={clsx('animate-fade rounded-2xl bg-surface p-4 text-ink', className)}>
      <div className="mb-3 flex items-center gap-3">
        <HazardSign kind={hazard.kind} size={48} />
        <div className="min-w-0 flex-1"><h2 className="text-[22px] leading-[1.05]">{t(`hazard.${hazard.kind}`)}</h2><p className="tnum text-[14px] text-muted">{ahead != null ? `${i18n.distance(ahead)} · ${t('hazard.aheadSub')}` : t(hit ? 'hazard.passedSub' : 'hazard.offRoute')}</p></div>
        <IconButton className="self-start" tone="ghost" label={t('action.close')} onClick={() => ui.selectHazard(null)}><X size={19} /></IconButton>
      </div>
      <HazardDetails hazard={hazard} ahead={ahead != null} />
    </section>
  )
}

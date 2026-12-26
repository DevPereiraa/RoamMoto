import clsx from 'clsx'
import { Check, ChevronDown, Split, X } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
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
import { NotchedCard } from '../ui/NotchedCard'

export function HazardCard({ hazard, style, className }: { hazard: Hazard; style?: CSSProperties; className?: string }) {
  const i18n = useI18n(), { t } = i18n, nav = useNavigation(), data = useData(), ui = useUI(), toast = useToast()
  const [open, setOpen] = useState(false)
  const hit = nav.onRoute.find((h) => h.hazard.id === hazard.id)
  const ahead = hit && hit.s > nav.s ? toMeters(hit.s - nav.s) : null
  const share = nav.remaining ? (ahead ?? 0) / nav.remaining : 0

  return (
    <NotchedCard side="bottom" tone="glass" label={t(`hazard.${hazard.kind}`)} className={clsx('animate-fade', className)} style={style} button={<IconButton tone="glass" label={t('action.close')} onClick={() => ui.selectHazard(null)}><X size={20} strokeWidth={1.6} /></IconButton>}>
      <div className="px-4 pt-4 pb-6 text-white" data-scrollable>
        <div className="flex items-center gap-3">
          <HazardSign kind={hazard.kind} size={42} />
          <div className="min-w-0"><h3 className="text-[17px] leading-tight">{t(`hazard.${hazard.kind}`)}</h3><p className="text-[14px] text-white/85">{t(ahead != null ? 'hazard.aheadSub' : hit ? 'hazard.passedSub' : 'hazard.offRoute')}</p></div>
        </div>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 flex h-9 w-full items-center justify-between text-[14px]">
          {ahead != null ? <span className="tnum">{i18n.distance(ahead)} <span className="text-white/80">· {i18n.minutes(nav.eta * share)}</span></span> : <SeverityMark level={hazard.severity} onDark />}
          <span className="flex items-center gap-1 text-[13px] text-white/85">{t(open ? 'action.less' : 'action.details')}<ChevronDown size={17} className={clsx('transition', open && 'rotate-180')} /></span>
        </button>
        {open && (
          <div className="animate-fade">
            <p className="mb-3 text-[14.500px] leading-snug">{i18n.text(hazard.note)}</p>
            <p className="mb-3 flex justify-between text-[13px] text-white/85"><SeverityMark level={hazard.severity} onDark /><span>{i18n.ago(hazard.reportedAt)}</span></p>
          </div>
        )}
        <div className="flex gap-1.5">
          {ahead != null && <Button size="sm" tone="accent" className="flex-1 px-3" icon={<Split size={16} />} onClick={() => nav.detour(hazard)}>{t('hazard.detour')}</Button>}
          {(open || ahead == null) && <Button size="sm" tone="glass" className="flex-1 px-3" icon={<Check size={16} />} onClick={() => { data.toggleHazard(hazard.id); ui.selectHazard(null); toast('toast.hazardResolved', { kind: hazard.kind }) }}>{t('hazard.resolve')}</Button>}
        </div>
      </div>
    </NotchedCard>
  )
}

import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { useI18n } from '../../contexts/PreferencesContext'
import { useToasts } from '../../contexts/ToastContext'
import { eventText } from '../../utils/eventText'

export function Toasts() {
  const { toasts, dismiss } = useToasts(), i18n = useI18n()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 top-[84px] z-[60] flex flex-col items-center gap-2 lg:top-auto lg:bottom-[232px]">
      {toasts.map((q) => {
        const Icon = q.tone === 'warn' ? TriangleAlert : q.tone === 'info' ? Info : CircleCheck
        return (
          <div key={q.id} className="pointer-events-auto flex max-w-[480px] animate-rise items-center gap-3 rounded-2xl bg-[#1c1c1b] py-2 pr-2 pl-4 text-[15px] text-white shadow-[0_16px_40px_-10px_#000000a0,inset_0_0_0_1px_#ffffff20]">
            <Icon size={19} className={q.tone === 'warn' ? 'shrink-0 text-[#ff7a74]' : 'shrink-0 text-[#ffcd1c]'} />
            <span className="py-1">{eventText(i18n, q.key, q.params)}</span>
            <button type="button" aria-label={i18n.t('action.close')} onClick={() => dismiss(q.id)} className="grid size-9 shrink-0 place-items-center rounded-xl hover:bg-white/15"><X size={16} /></button>
          </div>
        )
      })}
    </div>
  )
}

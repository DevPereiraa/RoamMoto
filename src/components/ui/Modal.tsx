import clsx from 'clsx'
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../contexts/PreferencesContext'
import { IconButton } from './Button'

interface Props { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; variant?: 'dialog' | 'drawer' }
/** Dialog on desktop, drawer from the left when asked, bottom sheet on phones. */
export function Modal({ title, onClose, children, footer, variant = 'dialog' }: Props) {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement>(null), close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab' || !ref.current) return
      const f = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,textarea,a[href]')]
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last?.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
    }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); before?.focus?.() }
  }, [])
  return createPortal(
    <div className={clsx('fixed inset-0 z-50 flex animate-fade bg-black/50 max-sm:items-end', variant === 'drawer' ? 'justify-end sm:justify-start sm:p-4' : 'items-center justify-center sm:p-6')} onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className={clsx('flex w-full flex-col overflow-hidden bg-panel text-ink outline-none max-sm:max-h-[92dvh] max-sm:rounded-t-[32px] sm:rounded-[36px]', variant === 'drawer' ? 'sm:h-full sm:max-w-[460px] sm:animate-slide max-sm:animate-rise' : 'max-h-full animate-rise sm:max-w-[500px]')}>
        <header className="flex items-center justify-between gap-4 px-6 pt-5 pb-3">
          <h2 className="text-[23px] leading-tight">{title}</h2>
          <IconButton label={t('action.close')} onClick={onClose}><X size={19} /></IconButton>
        </header>
        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">{footer}</footer>}
      </div>
    </div>, document.body)
}

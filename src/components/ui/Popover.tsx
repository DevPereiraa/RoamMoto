import clsx from 'clsx'
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { useDismiss } from '../../hooks/useDismiss'

interface Props { trigger: (p: { open: boolean; toggle: () => void }) => ReactNode; children: (close: () => void) => ReactNode; className?: string; align?: 'left' | 'right'; onOpen?: () => void }
export function Popover({ trigger, children, className, align = 'right', onOpen }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)
  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => { if (!open) onOpen?.(); setOpen(!open) } })}
      {open && <div className={clsx('absolute top-[calc(100%+10px)] z-40 animate-rise rounded-[28px] bg-surface p-4 text-ink shadow-[0_18px_50px_-12px_#00000073,inset_0_0_0_1px_var(--line)]', align === 'right' ? 'right-0' : 'left-0', className)}>{children(close)}</div>}
    </div>
  )
}

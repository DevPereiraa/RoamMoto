import clsx from 'clsx'
import { SearchX } from 'lucide-react'
import type { ReactNode } from 'react'

export function Chip({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={clsx('inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition', active ? 'bg-ink text-panel' : 'bg-surface text-ink shadow-[inset_0_0_0_1px_var(--line)] hover:bg-raised', className)}>{children}</button>
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode; aria?: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-raised p-1">
      {options.map((o) => <button key={o.value} type="button" role="radio" aria-checked={o.value === value} aria-label={o.aria} onClick={() => onChange(o.value)} className={clsx('h-9 flex-1 rounded-full px-3 text-[14px] font-semibold whitespace-nowrap transition', o.value === value ? 'bg-ink text-panel' : 'text-muted hover:text-ink')}>{o.label}</button>)}
    </div>
  )
}

export function Select<T extends string>({ value, options, onChange, label, className }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)} className={clsx('h-10 max-w-full rounded-full border-0 bg-surface px-4 text-[14px] font-semibold text-ink shadow-[inset_0_0_0_1px_var(--line)]', className)}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

export function EmptyState({ title, hint, action }: { title: string; hint: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[30px] border border-dashed border-track px-6 py-14 text-center">
      <SearchX size={30} strokeWidth={1.5} className="mb-1 text-muted" />
      <h3 className="text-[19px]">{title}</h3>
      <p className="max-w-sm text-muted">{hint}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

export function SkeletonList({ rows = 5, height = 92, grid }: { rows?: number; height?: number; grid?: string }) {
  return <div aria-busy="true" className={grid ?? 'grid gap-2.5'}>{Array.from({ length: rows }, (_, i) => <div key={i} className="animate-pulse rounded-[26px] bg-surface/70" style={{ height, animationDelay: `${i * 70}ms` }} />)}</div>
}

import clsx from 'clsx'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Tone = 'glass' | 'plain' | 'white' | 'accent' | 'ink' | 'ghost'
const tones: Record<Tone, string> = {
  glass: 'glass glass-ring hover:brightness-115',
  plain: 'bg-control text-ink shadow-[inset_0_0_0_1px_var(--line)] hover:bg-raised',
  white: 'bg-surface text-ink hover:bg-raised',
  accent: 'bg-accent text-accent-ink hover:opacity-85',
  ink: 'bg-ink text-panel hover:opacity-90',
  ghost: 'text-ink hover:bg-raised',
}

interface IconProps extends ButtonHTMLAttributes<HTMLButtonElement> { label: string; tone?: Tone; badge?: ReactNode; tip?: 'bottom' | 'left' | 'none' }
export function IconButton({ label, tone = 'plain', badge, tip = 'none', className, children, ...rest }: IconProps) {
  return (
    <button type="button" aria-label={label} title={tip === 'none' ? label : undefined} className={clsx('group relative grid size-11 shrink-0 place-items-center rounded-full transition duration-200 active:scale-95 disabled:opacity-45', tones[tone], className)} {...rest}>
      {children}
      {badge != null && badge !== 0 && <span className="tnum absolute -top-1 -right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-black px-1 text-[11px] font-semibold text-white">{badge}</span>}
      {tip !== 'none' && (
        <span aria-hidden className={clsx('pointer-events-none absolute z-30 rounded-full bg-black/85 px-3 py-1 text-[13px] whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:hidden', tip === 'bottom' ? 'top-[calc(100%+10px)] right-0' : 'top-1/2 right-[calc(100%+10px)] -translate-y-1/2')}>{label}</span>
      )}
    </button>
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { tone?: Tone; size?: 'sm' | 'md' | 'lg'; icon?: ReactNode; busy?: boolean }
export function Button({ tone = 'plain', size = 'md', icon, busy, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button type="button" disabled={disabled || busy} aria-busy={busy} className={clsx('inline-flex items-center justify-center gap-2 [&>svg]:shrink-0 rounded-full font-semibold whitespace-nowrap transition duration-200 active:scale-[.98] disabled:opacity-50', size === 'sm' ? 'h-9 px-4 text-[14px]' : size === 'lg' ? 'h-[52px] px-6 text-[16px]' : 'h-11 px-5 text-[15px]', tones[tone], className)} {...rest}>
      {busy ? <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> : icon}
      {children}
    </button>
  )
}

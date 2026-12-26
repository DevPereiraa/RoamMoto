import clsx from 'clsx'
import type { ReactNode } from 'react'
import { useI18n } from '../../contexts/PreferencesContext'
import type { MotoStatus, Severity, StationStatus } from '../../types'

type Tone = 'neutral' | 'amber' | 'danger' | 'ok' | 'plate'
const tones: Record<Tone, string> = {
  neutral: 'bg-raised text-ink', amber: 'bg-amber text-amber-ink', danger: 'bg-danger-soft text-danger', ok: 'bg-ok-soft text-ok', plate: 'bg-plate-pill text-white',
}
export function Pill({ tone = 'neutral', dot, className, children }: { tone?: Tone; dot?: string; className?: string; children: ReactNode }) {
  return <span className={clsx('tnum inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold whitespace-nowrap', tones[tone], className)}>{dot && <i className="size-1.5 rounded-full" style={{ background: dot }} />}{children}</span>
}

const stationDot: Record<StationStatus, string> = { available: '#2f9e63', limited: 'var(--amber)', full: 'var(--danger)', empty: 'var(--muted)' }
export function StationPill({ status }: { status: StationStatus }) {
  const { t } = useI18n()
  return <Pill dot={stationDot[status]}>{t(`station.status.${status}`)}</Pill>
}
export function MotoPill({ status }: { status: MotoStatus }) {
  const { t } = useI18n()
  return <Pill tone={status === 'available' ? 'ok' : status === 'maintenance' ? 'danger' : status === 'riding' ? 'amber' : 'neutral'}>{t(`moto.status.${status}`)}</Pill>
}
/** Severity reads from bar count as well as color. */
export function SeverityMark({ level, onDark, label = true }: { level: Severity; onDark?: boolean; label?: boolean }) {
  const { t } = useI18n()
  const n = { low: 1, medium: 2, high: 3 }[level]
  return (
    <span className="inline-flex items-center gap-2 text-[14px] font-semibold whitespace-nowrap">
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => <i key={i} className="w-1 rounded-full" style={{ height: 5 + i * 3, background: i <= n ? (level === 'high' ? (onDark ? '#ff6b66' : 'var(--danger)') : 'var(--amber)') : onDark ? '#ffffff45' : 'var(--track)' }} />)}
      </span>
      {label && t(`severity.${level}`)}
    </span>
  )
}

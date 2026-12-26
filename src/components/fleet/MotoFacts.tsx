import clsx from 'clsx'
import { useI18n } from '../../contexts/PreferencesContext'
import { MODELS } from '../../mocks/models'
import type { Moto } from '../../types'
import { rangeKm } from '../../utils/stations'

/** Category, engine, power and weight in one line. */
export function MotoSpecs({ moto, className }: { moto: Moto; className?: string }) {
  const { t, n } = useI18n(), m = MODELS[moto.model]
  return <span className={clsx('tnum block text-muted', className)}>{[t(`category.${moto.category}`), moto.engine, t('moto.specs', { hp: m.hp }), m.kg && `${n(m.kg)} kg`].filter(Boolean).join(' · ')}</span>
}

/** Instrument readings: energy with a bar, then range, helmets and rate. */
export function MotoGauges({ moto, className }: { moto: Moto; className?: string }) {
  const i18n = useI18n(), { t } = i18n, low = moto.energy < 25
  const facts = [[t('moto.range'), i18n.n(rangeKm(moto)), 'km'], [t('moto.helmets'), String(moto.helmets), ''], [t('moto.perMin'), i18n.money(moto.ratePerMin), '']]
  return (
    <dl className={className}>
      <div className="col-span-3">
        <div className="flex items-baseline justify-between"><dt className="text-[14px] text-muted">{t(moto.power === 'electric' ? 'moto.battery' : 'moto.fuel')}</dt><dd className="figure text-[26px] leading-none">{i18n.n(moto.energy)}<span className="text-[16px]"> %</span></dd></div>
        <div aria-hidden className="mt-1.5 flex h-2.5 gap-[3px]">{Array.from({ length: 16 }, (_, i) => <i key={i} className="flex-1 -skew-x-12 rounded-[2px]" style={{ background: i < Math.round(moto.energy / 6.25) ? (low ? 'var(--danger)' : 'var(--sign)') : 'var(--track)' }} />)}</div>
      </div>
      {facts.map(([label, value, unit]) => <div key={label}><dd className="figure text-[24px] leading-none whitespace-nowrap">{value}{unit && <span className="text-[15px]"> {unit}</span>}</dd><dt className="mt-1 text-[13px] leading-tight text-muted">{label}</dt></div>)}
    </dl>
  )
}

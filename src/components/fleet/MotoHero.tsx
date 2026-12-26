import { BatteryMedium, Fuel, HardHat, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '../../contexts/PreferencesContext'
import type { Moto } from '../../types'
import { rangeKm } from '../../utils/stations'
import { MotoPhoto } from '../ui/MotoPhoto'

function Stat({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return <div className="flex flex-col-reverse"><dt className="text-[13px] text-muted">{label}</dt><dd className="tnum flex items-center gap-1 text-[16px] leading-tight whitespace-nowrap">{icon}{value}</dd></div>
}

export function MotoHero({ moto }: { moto: Moto }) {
  const i18n = useI18n(), { t } = i18n, electric = moto.power === 'electric', Energy = electric ? BatteryMedium : Fuel
  return (
    <div className="flex h-[290px] flex-col pb-16 sm:h-[318px] [@media(max-height:800px)]:h-[256px] dark:bg-[radial-gradient(ellipse_50%_46%_at_50%_38%,#585858,transparent)]">
      <MotoPhoto key={moto.id} model={moto.model} title={t('moto.artAlt', { model: moto.model })} className="mx-auto min-h-0 w-full max-w-[340px] flex-1 animate-rise pb-3" />
      <dl className="flex shrink-0 justify-between gap-2">
        <Stat icon={<Energy size={16} strokeWidth={1.8} />} value={`${i18n.n(moto.energy)}%`} label={t(electric ? 'moto.battery' : 'moto.fuel')} />
        <Stat icon={null} value={`${i18n.n(rangeKm(moto))} km`} label={t('moto.range')} />
        <Stat icon={<HardHat size={16} strokeWidth={1.8} />} value={`${moto.helmets}×`} label={t('moto.helmets')} />
        <Stat icon={<Wallet size={15} strokeWidth={1.8} />} value={i18n.money(moto.ratePerMin)} label={t('moto.perMin')} />
      </dl>
    </div>
  )
}

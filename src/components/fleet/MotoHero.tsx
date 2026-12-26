import { BatteryMedium, Fuel, HardHat, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '../../contexts/PreferencesContext'
import type { Moto } from '../../types'
import { rangeKm } from '../../utils/stations'
import { MotoArt } from '../ui/MotoArt'

function Stat({ icon, value, label, align }: { icon: ReactNode; value: string; label: string; align?: 'right' }) {
  return <div className={align ? 'text-right' : ''}><dd className={`tnum flex items-center gap-1.5 text-[17px] leading-tight ${align ? 'flex-row-reverse' : ''}`}>{icon}{value}</dd><dt className="text-[13.500px] text-muted">{label}</dt></div>
}

export function MotoHero({ moto }: { moto: Moto }) {
  const i18n = useI18n(), { t } = i18n, electric = moto.power === 'electric', Energy = electric ? BatteryMedium : Fuel
  return (
    <div className="relative h-[290px] sm:h-[318px] [@media(max-height:800px)]:h-[256px] dark:bg-[radial-gradient(ellipse_44%_52%_at_50%_44%,#5a5f68,transparent)]">
      <div key={moto.id} className="absolute inset-x-0 top-0 bottom-0 animate-rise overflow-hidden" style={{ maskImage: 'linear-gradient(#000 72%, transparent 99%)' }}>
        <MotoArt category={moto.category} paint={moto.paint} electric={electric} title={t('moto.artAlt', { model: moto.model })} className="mx-auto h-auto w-full max-w-[400px] dark:brightness-125" />
      </div>
      <dl className="pointer-events-none absolute inset-x-0 bottom-14 flex items-end justify-between">
        <div className="grid gap-3"><Stat icon={<Energy size={17} strokeWidth={1.8} />} value={`${i18n.n(moto.energy)}%`} label={t(electric ? 'moto.battery' : 'moto.fuel')} /><Stat icon={null} value={`${i18n.n(rangeKm(moto))} km`} label={t('moto.range')} /></div>
        <div className="grid gap-3"><Stat align="right" icon={<HardHat size={17} strokeWidth={1.8} />} value={`${moto.helmets}×`} label={t('moto.helmets')} /><Stat align="right" icon={<Wallet size={16} strokeWidth={1.8} />} value={i18n.money(moto.ratePerMin)} label={t('moto.perMin')} /></div>
      </dl>
    </div>
  )
}

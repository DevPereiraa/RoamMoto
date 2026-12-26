import type { ReactNode } from 'react'

export function ViewFrame({ title, subtitle, actions, filters, children }: { title: string; subtitle: string; actions?: ReactNode; filters?: ReactNode; children: ReactNode }) {
  return (
    <div className="thin-scroll absolute inset-0 overflow-x-hidden overflow-y-auto bg-view px-4 pt-3 pb-28 lg:px-8 lg:pb-8 lg:pt-[108px] lg:pl-14">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-[27px] leading-tight lg:text-[32px]">{title}</h1><p className="tnum mt-1 text-muted">{subtitle}</p></div>{actions && <div className="flex flex-wrap gap-2">{actions}</div>}</div>
      {filters && <div className="mb-5 flex flex-wrap items-center gap-2">{filters}</div>}
      {children}
    </div>
  )
}

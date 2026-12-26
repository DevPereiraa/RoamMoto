import clsx from 'clsx'
import { Landmark, MapPin, Motorbike, Search, X } from 'lucide-react'
import { useCallback, useId, useMemo, useRef, useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import { useUI } from '../../contexts/UIContext'
import { useDismiss } from '../../hooks/useDismiss'
import { LANDMARKS } from '../../mocks/stations'
import { fold } from '../../utils/filters'

export function SearchBox({ className }: { className?: string }) {
  const i18n = useI18n(), { t } = i18n, data = useData(), ui = useUI(), id = useId()
  const [q, setQ] = useState(''), [open, setOpen] = useState(false), [cursor, setCursor] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(ref, open, useCallback(() => setOpen(false), []))

  const results = useMemo(() => {
    const k = fold(q.trim()).replace(/^#/, ''), hit = (...s: string[]) => s.some((v) => fold(v).includes(k))
    if (!k) return []
    return [
      ...data.allStations.filter((s) => hit(s.name, String(s.code).padStart(2, '0'), t(`zone.${s.zone}`), i18n.text(s.landmark))).slice(0, 5).map((s) => ({ id: s.id, Icon: MapPin, title: s.name, sub: `${t(`zone.${s.zone}`)} · ${t('station.motosCount', { count: s.available })}`, go: () => { ui.setView('map'); ui.previewTrip(null); ui.selectStation(s.id); ui.focusOn(s) } })),
      ...data.motos.filter((m) => hit(m.model, String(m.code), t(`category.${m.category}`))).slice(0, 5).map((m) => ({ id: m.id, Icon: Motorbike, title: `${m.model} #${m.code}`, sub: `${t(`category.${m.category}`)} · ${t(`moto.status.${m.status}`)}`, go: () => { ui.selectMoto(m.id); ui.setSheet('half') } })),
      ...LANDMARKS.filter((l) => hit(i18n.text(l.name))).slice(0, 4).map((l) => ({ id: l.id, Icon: Landmark, title: i18n.text(l.name), sub: t('search.landmark'), go: () => { ui.setView('map'); ui.previewTrip(null); ui.focusOn({ ...l, k: 1.6 }) } })),
    ]
  }, [q, data.allStations, data.motos, i18n, t, ui])
  const pick = (i: number) => { results[i]?.go(); setOpen(false); setQ('') }

  return (
    <div ref={ref} className={clsx('relative min-w-0', className)}>
      <label className="flex h-11 items-center gap-3 rounded-full bg-surface pr-2 pl-4 text-ink focus-within:outline-2 focus-within:outline-accent">
        <Search size={19} strokeWidth={1.8} className="shrink-0" />
        <input role="combobox" aria-expanded={open && !!q} aria-controls={id} aria-activedescendant={results[cursor] ? `${id}-${cursor}` : undefined} value={q} placeholder={t('search.placeholder')} aria-label={t('search.placeholder')}
          onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setCursor(0); setOpen(true) }}
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(results.length - 1, c + 1)) } else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)) } else if (e.key === 'Enter') pick(cursor) }}
          className="w-full min-w-0 bg-transparent text-ellipsis text-[15px] outline-none placeholder:text-muted max-lg:text-[16px]" />
        {q && <button type="button" aria-label={t('action.clear')} onClick={() => setQ('')} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-raised"><X size={16} /></button>}
      </label>
      {open && q.trim() && (
        <ul id={id} role="listbox" className="thin-scroll absolute top-[calc(100%+8px)] right-0 left-0 z-50 max-h-[380px] min-w-[290px] animate-rise overflow-y-auto rounded-[26px] bg-surface p-2 text-ink shadow-[0_18px_50px_-12px_#00000080,inset_0_0_0_1px_var(--line)]">
          {results.length === 0 && <li className="px-4 py-5 text-center text-muted">{t('search.empty', { query: q.trim() })}</li>}
          {results.map((r, i) => (
            <li key={r.id} id={`${id}-${i}`} role="option" aria-selected={i === cursor} onPointerEnter={() => setCursor(i)} onClick={() => pick(i)} className={clsx('flex cursor-pointer items-center gap-3 rounded-[18px] px-3 py-2.5', i === cursor && 'bg-raised')}>
              <r.Icon size={19} strokeWidth={1.7} className="shrink-0" /><span className="min-w-0"><span className="block truncate text-[15px]">{r.title}</span><span className="block truncate text-[13.500px] text-muted">{r.sub}</span></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

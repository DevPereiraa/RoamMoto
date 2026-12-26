import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { dictionaries, type TKey } from '../locales'
import type { Lang, Localized, Mode, Theme } from '../types'
import { storage } from '../utils/storage'

interface Prefs { theme?: Theme; lang?: Lang; mode?: Mode; split?: number }
const LOCALE: Record<Lang, string> = { en: 'en-US', es: 'es-ES', pt: 'pt-BR' }
const systemTheme = (): Theme => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

function makeI18n(lang: Lang) {
  const locale = LOCALE[lang], dict = dictionaries[lang]
  const n = (v: number, digits = 0) => new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v)
  const raw = (key: string) => (dict as Record<string, string>)[key] ?? key
  const t = (key: TKey, params?: Record<string, string | number>) => {
    const template = params && params.count === 1 && raw(`${key}.one`) !== `${key}.one` ? raw(`${key}.one`) : raw(key)
    return template.replace(/\{(\w+)\}/g, (_, k) => { const v = params?.[k]; return typeof v === 'number' ? new Intl.NumberFormat(locale, { useGrouping: k !== 'code' }).format(v) : String(v ?? '') })
  }
  const fmt = (o: Intl.DateTimeFormatOptions) => (iso: string) => new Intl.DateTimeFormat(locale, o).format(new Date(iso))
  const day = fmt({ day: 'numeric', month: 'short' })
  return {
    lang, t, n,
    text: (v: Localized | string) => (typeof v === 'string' ? v : v[lang]),
    distance: (m: number) => (m < 995 ? `${n(Math.max(0, Math.round(m / 10) * 10))} m` : `${n(m / 1000, 1)} km`),
    minutes: (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${n(Math.round(min % 60))} min` : `${n(Math.max(1, Math.round(min)))} min`),
    money: (v: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(v),
    day: (iso: string) => day(iso).replace(/\./g, ''),
    fullDay: fmt({ weekday: 'long', day: 'numeric', month: 'long' }),
    time: fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    ago: (iso: string) => {
      const min = Math.round((Date.now() - +new Date(iso)) / 60000), r = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'short' })
      return min < 1 ? r.format(0, 'second') : min < 60 ? r.format(-min, 'minute') : min < 1440 ? r.format(-Math.round(min / 60), 'hour') : r.format(-Math.round(min / 1440), 'day')
    },
  }
}
export type I18n = ReturnType<typeof makeI18n>

interface PrefsApi { theme: Theme; lang: Lang; mode: Mode; split: number; i18n: I18n; update: (p: Prefs) => void; reset: () => void }
const Ctx = createContext<PrefsApi>(null!)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Prefs>(() => storage.get<Prefs>('prefs') ?? {})
  const [system, setSystem] = useState<Theme>(systemTheme)
  const theme = saved.theme ?? system, lang = saved.lang ?? 'en', mode = saved.mode ?? 'rider', split = saved.split ?? 0.665

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)'), on = () => setSystem(systemTheme())
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  const i18n = useMemo(() => makeI18n(lang), [lang])
  useEffect(() => { document.documentElement.lang = lang; document.title = `RoamMoto · ${i18n.t('app.tagline')}` }, [lang, i18n])

  // Only explicit choices are written, so the system theme keeps applying until the user picks one.
  const update = useCallback((p: Prefs) => setSaved((s) => { const next = { ...s, ...p }; storage.set('prefs', next); return next }), [])
  const reset = useCallback(() => { storage.remove('prefs'); setSaved({}) }, [])
  const api = useMemo(() => ({ theme, lang, mode, split, i18n, update, reset }), [theme, lang, mode, split, i18n, update, reset])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
export const usePrefs = () => useContext(Ctx)
export const useI18n = () => useContext(Ctx).i18n

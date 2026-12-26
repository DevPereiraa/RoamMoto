import type { I18n } from '../contexts/PreferencesContext'
import type { TKey } from '../locales'

/** Toasts and notices store raw values so they re-translate when the language changes. */
export function eventText(i18n: I18n, key: string, params: Record<string, string | number> = {}) {
  const p = { ...params }
  if (p.kind) p.kind = i18n.t(`hazard.${p.kind}` as TKey)
  if (typeof p.distance === 'number') p.distance = i18n.distance(p.distance)
  return i18n.t(key as TKey, p)
}

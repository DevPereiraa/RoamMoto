/** Single entry point to localStorage. Every key lives under one versioned namespace. */
const NS = 'roammoto:v1:'
export type StoreKey = 'prefs' | 'data' | 'journey' | 'filters'

export const storage = {
  get<T>(key: StoreKey): T | null {
    try {
      const v = localStorage.getItem(NS + key)
      return v ? (JSON.parse(v) as T) : null
    } catch {
      return null
    }
  },
  set(key: StoreKey, value: unknown) {
    try { localStorage.setItem(NS + key, JSON.stringify(value)) } catch { /* private mode or quota: keep running in memory */ }
  },
  remove(...keys: StoreKey[]) {
    try { keys.forEach((k) => localStorage.removeItem(NS + k)) } catch { /* same as above */ }
  },
}

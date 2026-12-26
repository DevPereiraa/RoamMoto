import { useCallback, useEffect, useState } from 'react'

const seen = new Set<string>()
/** Shows a skeleton the first time a screen opens in a session, and again on manual refresh. */
export function useSimulatedLoad(key: string, ms = 520) {
  const [loading, setLoading] = useState(!seen.has(key))
  useEffect(() => {
    if (!loading) return
    const id = setTimeout(() => { seen.add(key); setLoading(false) }, ms)
    return () => clearTimeout(id)
  }, [loading, key, ms])
  return [loading, useCallback(() => setLoading(true), [])] as const
}

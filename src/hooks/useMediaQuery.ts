import { useEffect, useState } from 'react'

export function useMediaQuery(query: string) {
  const [match, set] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query), on = () => set(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}
export const useIsDesktop = () => useMediaQuery('(min-width: 1080px)')

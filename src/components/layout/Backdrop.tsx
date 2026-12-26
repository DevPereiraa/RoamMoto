import { usePrefs } from '../../contexts/PreferencesContext'

/** Blurred terrain behind the desktop shell. */
export function Backdrop() {
  const { theme } = usePrefs()
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -inset-24 bg-cover bg-center blur-[48px] saturate-150 dark:brightness-150" style={{ backgroundImage: `url(${theme === 'dark' ? '/terrain-night.webp' : '/terrain-day.webp'})` }} />
    </div>
  )
}

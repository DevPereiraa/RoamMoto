import clsx from 'clsx'
import { Bell, Camera, Moon, RotateCcw, Sun, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { usePrefs } from '../../contexts/PreferencesContext'
import { useToast } from '../../contexts/ToastContext'
import { useUI } from '../../contexts/UIContext'
import type { Lang } from '../../types'
import { eventText } from '../../utils/eventText'
import { Button, IconButton } from '../ui/Button'
import { Segmented } from '../ui/Fields'
import { RiderAvatar } from '../ui/Marks'
import { PhotoCredits } from '../ui/PhotoCredits'
import { Popover } from '../ui/Popover'

const LANGS: { value: Lang; label: string; name: string }[] = [{ value: 'en', label: 'EN', name: 'English' }, { value: 'es', label: 'ES', name: 'Español' }, { value: 'pt', label: 'PT', name: 'Português' }]

export function ThemeToggle({ glass }: { glass?: boolean }) {
  const { theme, update, i18n: { t } } = usePrefs()
  return <IconButton tone={glass ? 'glass' : 'plain'} tip="bottom" label={t(theme === 'dark' ? 'theme.toLight' : 'theme.toDark')} onClick={() => update({ theme: theme === 'dark' ? 'light' : 'dark' })}>{theme === 'dark' ? <Sun size={20} strokeWidth={1.6} /> : <Moon size={19} strokeWidth={1.6} />}</IconButton>
}

export function LanguageSelect({ glass }: { glass?: boolean }) {
  const { lang, update, i18n: { t } } = usePrefs()
  return (
    <Popover className="w-44 p-2!" trigger={({ open, toggle }) => <IconButton tone={glass ? 'glass' : 'plain'} tip={open ? 'none' : 'bottom'} aria-expanded={open} label={t('lang.label')} onClick={toggle}><span className="text-[14px] font-semibold">{lang.toUpperCase()}</span></IconButton>}>
      {(close) => LANGS.map((l) => <button key={l.value} type="button" lang={l.value} aria-pressed={l.value === lang} onClick={() => { update({ lang: l.value }); close() }} className={clsx('flex h-11 w-full items-center justify-between rounded-full px-4', l.value === lang ? 'bg-ink text-panel' : 'hover:bg-raised')}>{l.name}<span className="text-[13px] opacity-75">{l.label}</span></button>)}
    </Popover>
  )
}

export function NoticeBell() {
  const { i18n } = usePrefs(), { t } = i18n, { notices, readNotices } = useData()
  const unread = notices.filter((n) => !n.read).length
  return (
    <Popover className="w-[min(340px,calc(100vw-24px))] max-lg:-right-13 lg:-right-[70px]" trigger={({ open, toggle }) => <IconButton label={t('notice.title')} aria-expanded={open} badge={unread} onClick={() => { if (open) readNotices(); toggle() }}><Bell size={20} strokeWidth={1.6} /></IconButton>}>
      {() => (
        <div>
          <div className="mb-2 flex items-center justify-between"><h2 className="text-[18px]">{t('notice.title')}</h2><button type="button" disabled={!unread} onClick={readNotices} className="h-9 rounded-full px-3 text-[14px] text-muted hover:bg-raised disabled:opacity-50">{t('notice.markRead')}</button></div>
          <ul className="thin-scroll max-h-[320px] overflow-y-auto">
            {notices.length === 0 && <li className="py-6 text-center text-muted">{t('notice.empty')}</li>}
            {notices.map((n) => <li key={n.id} className="flex gap-3 border-t border-line py-3 text-[14.500px]"><i className={clsx('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-track' : n.tone === 'warn' ? 'bg-accent' : 'bg-muted')} /><span>{eventText(i18n, n.key, n.params)}<span className="mt-0.5 block text-[13px] text-muted">{i18n.ago(n.at)}</span></span></li>)}
          </ul>
        </div>
      )}
    </Popover>
  )
}

export function AccountMenu() {
  const { mode, lang, theme, update, reset, i18n: { t } } = usePrefs(), ui = useUI(), toast = useToast(), data = useData(), [credits, setCredits] = useState(false)
  return (<>
    <Popover className="w-[min(320px,calc(100vw-24px))]" trigger={({ open, toggle }) => <button type="button" aria-label={t('account.title')} aria-expanded={open} onClick={toggle} className="rounded-full transition active:scale-95"><RiderAvatar /></button>}>
      {(close) => (
        <div className="grid gap-4">
          <div className="flex items-center gap-3"><RiderAvatar size={48} /><div><p className="text-[18px] leading-tight">Noa Ferreira</p><p className="text-[14px] text-muted">{t('account.sub', { count: data.trips.length })}</p></div></div>
          <div><p className="mb-1.5 text-[14px] text-muted">{t('account.mode')}</p><Segmented label={t('account.mode')} value={mode} onChange={(m) => { update({ mode: m }); ui.setView(m === 'ops' ? 'ops' : 'map'); close() }} options={[{ value: 'rider', label: t('mode.rider') }, { value: 'ops', label: t('mode.ops') }]} /></div>
          <div><p className="mb-1.5 text-[14px] text-muted">{t('lang.label')}</p><Segmented label={t('lang.label')} value={lang} onChange={(l) => update({ lang: l })} options={LANGS.map((l) => ({ value: l.value, label: l.label, aria: l.name }))} /></div>
          <div><p className="mb-1.5 text-[14px] text-muted">{t('theme.label')}</p><Segmented label={t('theme.label')} value={theme} onChange={(v) => update({ theme: v })} options={[{ value: 'light', label: t('theme.light') }, { value: 'dark', label: t('theme.dark') }]} /></div>
          <div className="grid gap-1.5 border-t border-line pt-4">
            <Button size="sm" icon={<Undo2 size={16} />} onClick={() => { reset(); toast('toast.prefsReset'); close() }}>{t('account.resetPrefs')}</Button>
            <Button size="sm" icon={<RotateCcw size={16} />} onClick={() => { ui.setConfirmReset(true); close() }}>{t('account.resetData')}</Button>
            <Button size="sm" icon={<Camera size={16} />} onClick={() => { setCredits(true); close() }}>{t('credits.title')}</Button>
          </div>
        </div>
      )}
    </Popover>
    {credits && <PhotoCredits onClose={() => setCredits(false)} />}
  </>)
}

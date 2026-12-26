import { useI18n } from '../../contexts/PreferencesContext'
import { MODELS } from '../../mocks/models'
import { Modal } from './Modal'
import { MotoPhoto } from './MotoPhoto'

export function PhotoCredits({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  return (
    <Modal title={t('credits.title')} onClose={onClose}>
      <p className="mb-3 leading-relaxed text-muted">{t('credits.note')}</p>
      <ul>
        {Object.entries(MODELS).map(([name, { credit }]) => (
          <li key={name} className="flex items-center gap-4 border-t border-line py-2.5">
            <MotoPhoto model={name} className="h-12 w-18 shrink-0" />
            <div className="min-w-0 text-[14px]"><a href={credit.source} target="_blank" rel="noreferrer" className="block truncate font-semibold underline underline-offset-2">{name}</a><span className="text-muted">{credit.author}, </span><a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="text-muted underline underline-offset-2">{credit.license}</a></div>
          </li>
        ))}
      </ul>
    </Modal>
  )
}

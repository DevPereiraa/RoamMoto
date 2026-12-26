import { useData } from '../../contexts/DataContext'
import { useI18n } from '../../contexts/PreferencesContext'
import type { Category, Severity } from '../../types'
import { Button } from '../ui/Button'
import { Chip, Segmented } from '../ui/Fields'

export const CATEGORIES: Category[] = ['urban', 'scooter', 'adventure', 'touring']
export const SEVERITIES: Severity[] = ['low', 'medium', 'high']
export const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((q) => q !== v) : [...list, v])

export function CategoryChips() {
  const { filters, patchFilters } = useData(), { t } = useI18n()
  return <div className="flex flex-wrap gap-1.5">{CATEGORIES.map((c) => <Chip key={c} active={filters.categories.includes(c)} onClick={() => patchFilters({ categories: toggle(filters.categories, c) })}>{t(`category.${c}`)}</Chip>)}</div>
}
export function SeverityChips() {
  const { filters, patchFilters } = useData(), { t } = useI18n()
  return <div className="flex flex-wrap gap-1.5">{SEVERITIES.map((c) => <Chip key={c} active={filters.severities.includes(c)} onClick={() => patchFilters({ severities: toggle(filters.severities, c) })}>{t(`severity.${c}`)}</Chip>)}</div>
}
export function AvailabilityFilter() {
  const { filters, patchFilters } = useData(), { t } = useI18n()
  return <Segmented label={t('filter.availability')} value={filters.stationStatus} onChange={(stationStatus) => patchFilters({ stationStatus })} options={(['any', 'motos', 'parking'] as const).map((value) => ({ value, label: t(`filter.${value}`) }))} />
}

export function FilterPanel() {
  const { filterCount, resetFilters } = useData(), { t } = useI18n()
  return (
    <div className="grid gap-4">
      <fieldset><legend className="mb-2 text-[14px] text-muted">{t('filter.category')}</legend><CategoryChips /></fieldset>
      <fieldset><legend className="mb-2 text-[14px] text-muted">{t('filter.availability')}</legend><AvailabilityFilter /></fieldset>
      <fieldset><legend className="mb-2 text-[14px] text-muted">{t('filter.severity')}</legend><SeverityChips /></fieldset>
      <Button size="sm" disabled={!filterCount} onClick={resetFilters}>{t('filter.clear')}</Button>
    </div>
  )
}

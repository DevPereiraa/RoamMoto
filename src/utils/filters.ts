import type { Filters, Moto, StationInfo } from '../types'
import { rangeKm } from './stations'

export function stationMatches(s: StationInfo, f: Filters, favorites: string[]) {
  if (f.favoritesOnly && !favorites.includes(s.id)) return false
  if (f.categories.length && s.available === 0) return false
  return f.stationStatus === 'any' || (f.stationStatus === 'motos' ? s.available > 0 : s.spots > 0)
}
export function motoMatches(m: Moto, f: Filters, favorites: string[]) {
  return (!f.categories.length || f.categories.includes(m.category)) && rangeKm(m) >= f.minRange && (!f.favoritesOnly || favorites.includes(m.id))
}
export const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

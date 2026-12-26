import type { I18n } from '../contexts/PreferencesContext'
import { STATIONS } from '../mocks/stations'
import type { Hazard, Zone } from '../types'
import { edgeById, locate } from './network'

const JUNCTIONS: Record<string, string> = { juniper: 'Juniper Fork', j1: 'Needle Cross', j2: 'Tower Cross', j3: 'Copper Bend', j4: 'Upper Creek', j5: 'Salt Road', j6: 'North Gate', j7: 'Lantern Fork', j8: 'Gravel Fork', j9: 'Border Fork', j10: 'Mill Fork' }
const nodeName = (id: string) => STATIONS.find((s) => s.nodeId === id)?.name.replace(' Station', '') ?? JUNCTIONS[id] ?? id
export const roadName = (edge: string, t: I18n['t']) => { const e = edgeById.get(edge)!; return t('road.between', { a: nodeName(e.a), b: nodeName(e.b) }) }

export function hazardZone(h: Hazard): Zone {
  if (edgeById.get(h.at.edge)!.city) return 'city'
  return locate(h.at).x < 620 ? 'coast' : 'ridge'
}

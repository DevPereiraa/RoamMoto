import { STATIONS } from '../mocks/stations'
import type { Category, Moto, StationInfo, StationStatus } from '../types'
import { nodeElevation, nodes } from './network'

export function describeStations(motos: Moto[], categories: Category[] = []): StationInfo[] {
  return STATIONS.map((s) => {
    const docked = motos.filter((m) => m.stationId === s.id)
    const available = docked.filter((m) => m.status === 'available' && (!categories.length || categories.includes(m.category))).length
    const spots = Math.max(0, s.capacity - docked.length)
    const status: StationStatus = available === 0 ? 'empty' : spots === 0 ? 'full' : available === 1 || spots === 1 ? 'limited' : 'available'
    const [x, y] = nodes[s.nodeId]
    return { ...s, x, y, elevation: nodeElevation(s.nodeId), available, docked: docked.length, spots, status }
  })
}

export const rangeKm = (m: Moto) => Math.round((m.fullRangeKm * m.energy) / 100)
export const UNLOCK_FEE = 1
export const rideCost = (m: Moto, minutes: number) => Math.round((UNLOCK_FEE + m.ratePerMin * Math.max(1, minutes)) * 100) / 100

export type Lang = 'en' | 'es' | 'pt'
export type Theme = 'light' | 'dark'
export type Localized = Record<Lang, string>

export type ViewId = 'map' | 'stations' | 'fleet' | 'hazards' | 'trips' | 'ops'
export type Mode = 'rider' | 'ops'
export type Zone = 'city' | 'coast' | 'ridge'

export type Category = 'urban' | 'scooter' | 'adventure' | 'touring'
export type MotoStatus = 'available' | 'reserved' | 'riding' | 'maintenance' | 'away'

export interface Moto {
  id: string
  code: number
  model: string
  category: Category
  engine: string
  power: 'fuel' | 'electric'
  /** Remaining fuel or battery, 0-100 */
  energy: number
  fullRangeKm: number
  /** Station where it is docked. null while on the road. */
  stationId: string | null
  status: MotoStatus
  helmets: number
  ratePerMin: number
  odometerKm: number
  serviceInKm: number
  note: Localized
  paint: string
}

export type Amenity = 'charger' | 'helmets' | 'workshop' | 'cafe' | 'covered'
export type StationStatus = 'available' | 'limited' | 'full' | 'empty'

export interface Station {
  id: string
  code: number
  name: string
  nodeId: string
  zone: Zone
  capacity: number
  amenities: Amenity[]
  landmark: Localized
}

export interface StationInfo extends Station {
  x: number
  y: number
  elevation: number
  available: number
  docked: number
  spots: number
  status: StationStatus
}

/** A position on the road network: distance in world units from the edge's first node. */
export interface RoadPos { edge: string; d: number }
/** A stretch of one edge, travelled from `from` to `to` (reversed when from > to). */
export interface Leg { edge: string; from: number; to: number }

export type HazardKind = 'rockfall' | 'oil' | 'gravel' | 'roadwork' | 'curve' | 'flood' | 'animals' | 'wind' | 'sand'
export type Severity = 'low' | 'medium' | 'high'

export interface Hazard {
  id: string
  kind: HazardKind
  severity: Severity
  at: RoadPos
  note: Localized | string
  reporter: string
  reportedAt: string
  status: 'active' | 'resolved'
  review: 'pending' | 'confirmed'
  confirmations: number
  mine?: boolean
}

export interface Trip {
  id: string
  motoId: string
  fromId: string
  toId: string
  startedAt: string
  durationMin: number
  distanceM: number
  cost: number
  legs: Leg[]
  fresh?: boolean
}

export interface Rental {
  motoId: string
  state: 'reserved' | 'riding'
  originId: string
  since: string
}

export interface Journey {
  legs: Leg[]
  destId: string
  avoid: string[]
  startedAt: string
}

export type ScenarioId = 'baseline' | 'storm' | 'rush'

export interface Notice {
  id: string
  key: string
  params?: Record<string, string | number>
  at: string
  read: boolean
  tone: 'info' | 'success' | 'warn'
}

export interface Filters {
  categories: Category[]
  stationStatus: 'any' | 'motos' | 'parking'
  severities: Severity[]
  minRange: number
  favoritesOnly: boolean
}

export interface DataState {
  motos: Moto[]
  hazards: Hazard[]
  trips: Trip[]
  favorites: string[]
  rental: Rental | null
  scenario: ScenarioId
  notices: Notice[]
}

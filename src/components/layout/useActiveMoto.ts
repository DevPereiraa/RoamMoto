import { useData } from '../../contexts/DataContext'
import { useUI } from '../../contexts/UIContext'

/** The selected moto with its station, its last ride and the latest journeys of the pilot. */
export function useActiveMoto() {
  const data = useData(), ui = useUI()
  const moto = data.motos.find((m) => m.id === ui.motoId) ?? data.motos[0]
  const own = data.trips.find((q) => q.motoId === moto.id), last = own ?? data.trips[0]
  return { moto, last, station: data.allStations.find((s) => s.id === moto.stationId) ?? null, latest: data.trips.filter((q) => q.id !== last.id), fav: data.favorites.includes(moto.id) }
}

import type { DataState, Filters, Hazard, HazardKind, Journey, Moto, ScenarioId, Severity, Trip } from '../types'
import { edgeById, legsFromNodes, legsLength, rideMinutes, toMeters } from '../utils/network'
import { rideCost } from '../utils/stations'
import { seedMotos } from './motos'
import { STATIONS } from './stations'

const MIN = 60_000, DAY = 86_400_000
const ago = (ms: number) => new Date(Date.now() - ms).toISOString()

type HRow = [id: string, kind: HazardKind, sev: Severity, edge: string, at: number, minsAgo: number, by: string, review: Hazard['review'], conf: number, en: string, es: string, pt: string]
const hazardRows: HRow[] = [
  ['hz-01', 'rockfall', 'high', 'cedar-j1', 0.86, 42, 'Ines R.', 'confirmed', 9, 'Fist-sized rocks across the uphill lane after the cutting. More may come down with the wind.', 'Rocas del tamaño de un puño en el carril de subida tras el desmonte. Pueden caer más con el viento.', 'Pedras do tamanho de um punho na faixa de subida depois do corte. Podem cair mais com o vento.'],
  ['hz-02', 'gravel', 'medium', 'cedar-j8', 0.6, 190, 'Tomás V.', 'confirmed', 4, 'Loose gravel washed onto the exit of the second bend. Stay left.', 'Grava suelta a la salida de la segunda curva. Mantente a la izquierda.', 'Cascalho solto na saída da segunda curva. Fique à esquerda.'],
  ['hz-03', 'oil', 'high', 'king-alameda', 0.55, 25, 'Mika O.', 'confirmed', 6, 'Diesel trail from a delivery van, about 30 m long and shiny.', 'Rastro de gasóleo de una furgoneta, unos 30 m y muy brillante.', 'Rastro de diesel de uma van de entregas, cerca de 30 m e bem brilhante.'],
  ['hz-04', 'roadwork', 'medium', 'marina-harbor', 0.5, 1500, 'RoamMoto Ops', 'confirmed', 11, 'Single lane with stop-and-go lights until Friday evening.', 'Un solo carril con semáforo alterno hasta el viernes por la tarde.', 'Faixa única com semáforo alternado até sexta à noite.'],
  ['hz-05', 'curve', 'medium', 'windmill-j4', 0.62, 9200, 'RoamMoto Ops', 'confirmed', 15, 'Bend tightens past the apex and the guardrail ends early.', 'La curva se cierra tras el vértice y el guardarraíl termina antes.', 'A curva fecha depois do ápice e o guard-rail termina antes.'],
  ['hz-06', 'wind', 'high', 'falcon-j6', 0.4, 75, 'Aurel D.', 'confirmed', 5, 'Gusts around 70 km/h on the open saddle. Heavy for tall bikes.', 'Rachas de unos 70 km/h en el collado abierto. Duro para motos altas.', 'Rajadas de cerca de 70 km/h no trecho aberto. Pesado para motos altas.'],
  ['hz-07', 'animals', 'low', 'gull-windmill', 0.33, 320, 'Paula S.', 'confirmed', 3, 'Goats grazing on the verge, usually before sunset.', 'Cabras pastando en el arcén, sobre todo antes del atardecer.', 'Cabras pastando no acostamento, em geral antes do pôr do sol.'],
  ['hz-08', 'sand', 'medium', 'saltpan-j9', 0.4, 610, 'Yusuf A.', 'confirmed', 4, 'Sand drift covers half the lane beside the salt works.', 'La arena cubre medio carril junto a las salinas.', 'A areia cobre meia faixa ao lado das salinas.'],
  ['hz-09', 'roadwork', 'low', 'exchange-king', 0.35, 2900, 'RoamMoto Ops', 'confirmed', 7, 'Tram track repair, metal plates are slippery when wet.', 'Reparación de vías, las placas metálicas resbalan con lluvia.', 'Reparo nos trilhos do bonde, chapas de metal escorregam quando molhadas.'],
  ['hz-10', 'rockfall', 'medium', 'quarry-mesa', 0.52, 480, 'Lena K.', 'confirmed', 2, 'Small slide cleared to the shoulder, dust still on the tarmac.', 'Pequeño desprendimiento apartado al arcén, queda polvo en el asfalto.', 'Pequeno deslizamento removido para o acostamento, ainda há poeira no asfalto.'],
  ['hz-11', 'gravel', 'low', 'quarry-j9', 0.6, 95, 'Bruno F.', 'pending', 1, 'Truck dropped chippings near the quarry turn-off.', 'Un camión perdió gravilla cerca del desvío de la cantera.', 'Um caminhão derrubou brita perto do acesso à pedreira.'],
  ['hz-12', 'flood', 'medium', 'foundry-quay', 0.6, 18, 'Nadia C.', 'pending', 0, 'Standing water under the rail bridge, ankle deep on the right.', 'Agua acumulada bajo el puente del tren, hasta el tobillo a la derecha.', 'Água parada sob a ponte férrea, na altura do tornozelo à direita.'],
  ['hz-13', 'curve', 'low', 'observatory-j10', 0.5, 55, 'Owen P.', 'pending', 0, 'Chevron sign is missing on the blind left-hander.', 'Falta la señal de curva en la izquierda ciega.', 'Falta a placa de curva na esquerda cega.'],
  ['hz-14', 'oil', 'medium', 'harbor-oldtown', 0.4, 4300, 'Ravi M.', 'confirmed', 8, 'Spill outside the workshop gate, sand has been spread.', 'Derrame frente al taller, ya se ha echado arena.', 'Derramamento em frente à oficina, areia já foi espalhada.'],
]
const toHazard = ([id, kind, severity, edge, at, mins, reporter, review, confirmations, en, es, pt]: HRow): Hazard => ({
  id, kind, severity, at: { edge, d: edgeById.get(edge)!.length * at }, reporter, review, confirmations, note: { en, es, pt }, reportedAt: ago(mins * MIN), status: id === 'hz-14' ? 'resolved' : 'active',
})

const stormRows: HRow[] = [
  ['st-01', 'flood', 'high', 'j5-alameda', 0.4, 12, 'RoamMoto Ops', 'confirmed', 6, 'Flash flood over the ford. Do not cross.', 'Crecida repentina en el vado. No cruzar.', 'Enxurrada sobre a passagem molhada. Não atravesse.'],
  ['st-02', 'wind', 'high', 'observatory-cedar', 0.5, 9, 'RoamMoto Ops', 'confirmed', 4, 'Storm front on the ridge with sideways rain.', 'Frente de tormenta en la cresta con lluvia lateral.', 'Frente de tempestade na serra com chuva lateral.'],
  ['st-03', 'rockfall', 'high', 'j2-mesa', 0.45, 6, 'Lena K.', 'confirmed', 3, 'Boulder blocking the inside lane below the towers.', 'Una roca bloquea el carril interior bajo las torres.', 'Uma rocha bloqueia a faixa interna abaixo das torres.'],
  ['st-04', 'flood', 'medium', 'lantern-gull', 0.6, 21, 'Paula S.', 'pending', 1, 'Waves are breaking over the low section of the coast road.', 'Las olas rompen sobre el tramo bajo de la costa.', 'As ondas quebram sobre o trecho baixo da estrada costeira.'],
]

type TRow = [day: number, time: string, moto: number, path: string[], pace: number]
const tripRows: TRow[] = [
  [2, '12:15', 2841, ['marina', 'oldtown', 'king', 'alameda'], 1.3],
  [4, '11:59', 2230, ['oldtown', 'exchange', 'king'], 1.6],
  [7, '15:10', 1552, ['marina', 'harbor', 'quay', 'foundry', 'alameda'], 1.2],
  [9, '08:42', 3110, ['cedar', 'falcon', 'j6', 'mesa'], 1.1],
  [12, '17:26', 4415, ['marina', 'gull', 'lantern', 'j7', 'observatory'], 1.15],
  [15, '09:05', 2246, ['king', 'exchange', 'drycreek'], 1.4],
  [19, '18:33', 3140, ['gull', 'windmill', 'j4', 'j1', 'cedar'], 1.1],
  [23, '07:48', 1503, ['exchange', 'oldtown', 'harbor'], 1.5],
  [28, '16:20', 4430, ['mesa', 'quarry', 'j9', 'eastgate'], 1.05],
  [33, '10:12', 3133, ['foundry', 'alameda', 'j5', 'saltpan'], 1.15],
  [38, '13:55', 2285, ['saltpan', 'juniper', 'drycreek', 'exchange'], 1.2],
  [46, '19:04', 1533, ['king', 'foundry', 'quay'], 1.5],
  [57, '06:37', 3152, ['observatory', 'j10', 'windmill', 'marina'], 1.1],
]
const stationAt = (node: string) => STATIONS.find((s) => s.nodeId === node)!.id

function seedTrips(motos: Moto[]): Trip[] {
  return tripRows.map(([day, time, code, path, pace], i) => {
    const legs = legsFromNodes(path)
    const start = new Date(Date.now() - day * DAY)
    const [hh, mm] = time.split(':').map(Number)
    start.setHours(hh, mm, 0, 0)
    const durationMin = Math.round(rideMinutes(legs) * pace)
    return {
      id: `tr-${i + 1}`, motoId: `mt-${code}`, fromId: stationAt(path[0]), toId: stationAt(path[path.length - 1]), startedAt: start.toISOString(), durationMin,
      distanceM: Math.round(toMeters(legsLength(legs))), cost: rideCost(motos.find((m) => m.code === code)!, durationMin), legs,
    }
  })
}

export function buildData(scenario: ScenarioId = 'baseline'): DataState {
  let motos = seedMotos()
  const hazards = hazardRows.map(toHazard)
  if (scenario === 'storm') hazards.unshift(...stormRows.map(toHazard))
  if (scenario === 'rush') {
    // Commuters empty the city: most urban units leave their stations.
    const city = new Set(STATIONS.filter((s) => s.zone === 'city').map((s) => s.id))
    motos = motos.map((m, i) => (m.stationId && city.has(m.stationId) && m.status === 'available' && i % 4 ? { ...m, status: 'away', stationId: null } : m))
  }
  return {
    motos, hazards, trips: seedTrips(motos), scenario, favorites: ['st-12', 'st-05', 'mt-2841'],
    rental: { motoId: 'mt-2841', state: 'riding', originId: 'st-22', since: ago(3 * MIN) },
    notices: [
      { id: 'n1', key: 'notice.hazardAhead', params: { kind: 'rockfall', station: 'Cedar Ridge Station' }, at: ago(2 * MIN), read: false, tone: 'warn' },
      { id: 'n2', key: 'notice.rideStarted', params: { code: 2841, station: 'Saltpan' }, at: ago(3 * MIN), read: false, tone: 'success' },
      { id: 'n3', key: 'notice.serviceSoon', params: { code: 3140, km: 70 }, at: ago(260 * MIN), read: true, tone: 'info' },
    ],
  }
}

/** The demo opens mid-ride: Saltpan to Cedar Ridge, just past the salt flats. */
export function buildJourney(): { journey: Journey; s: number } {
  const legs = legsFromNodes(['saltpan', 'juniper', 'j1', 'cedar'])
  return { journey: { legs, destId: 'st-12', avoid: [], startedAt: ago(3 * MIN) }, s: legsLength(legs) * 0.45 }
}

export const defaultFilters: Filters = { categories: [], stationStatus: 'any', severities: [], minRange: 0, favoritesOnly: false }

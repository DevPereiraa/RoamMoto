import type { Localized, Station } from '../types'

const L = (en: string, es: string, pt: string): Localized => ({ en, es, pt })
const S = (code: number, name: string, nodeId: string, zone: Station['zone'], capacity: number, amenities: Station['amenities'], landmark: Localized): Station => ({
  id: `st-${String(code).padStart(2, '0')}`, code, name, nodeId, zone, capacity, amenities, landmark,
})

export const STATIONS: Station[] = [
  S(1, 'Cape Lantern Station', 'lantern', 'coast', 6, ['helmets', 'cafe'], L('Below the old lighthouse, sea-facing bays', 'Bajo el viejo faro, plazas frente al mar', 'Abaixo do farol antigo, vagas de frente para o mar')),
  S(2, 'Exchange Square', 'exchange', 'city', 8, ['charger', 'helmets', 'covered'], L('North arcade of the stock exchange', 'Arcada norte de la bolsa', 'Arcada norte da bolsa de valores')),
  S(3, 'Gull Point', 'gull', 'coast', 5, ['helmets'], L('Gravel lay-by above the cliffs', 'Apartadero de grava sobre los acantilados', 'Recuo de cascalho acima das falésias')),
  S(4, 'Old Town', 'oldtown', 'city', 7, ['charger', 'helmets', 'covered'], L('Under the market hall colonnade', 'Bajo la columnata del mercado', 'Sob a colunata do mercado municipal')),
  S(5, 'Marina', 'marina', 'coast', 8, ['charger', 'helmets', 'cafe'], L('Beside pier three and the ferry gate', 'Junto al muelle tres y la terminal del ferry', 'Ao lado do píer três e do portão da balsa')),
  S(6, 'Old Harbour', 'harbor', 'coast', 6, ['charger', 'workshop'], L('Inside the former fish auction', 'Dentro de la antigua lonja', 'Dentro do antigo leilão de peixe')),
  S(7, 'King Street', 'king', 'city', 6, ['charger', 'helmets', 'covered'], L('Level 0 of the tram interchange', 'Nivel 0 del intercambiador de tranvía', 'Nível 0 do terminal de bondes')),
  S(8, 'South Quay', 'quay', 'coast', 5, ['helmets', 'cafe'], L('End of the container promenade', 'Al final del paseo de contenedores', 'No fim do calçadão dos contêineres')),
  S(9, 'Alameda', 'alameda', 'city', 6, ['charger', 'helmets'], L('Tree-lined side of the botanical garden', 'Lado arbolado del jardín botánico', 'Lado arborizado do jardim botânico')),
  S(11, 'Foundry Yard', 'foundry', 'city', 7, ['charger', 'workshop', 'covered'], L('Main workshop, brick hall B', 'Taller principal, nave de ladrillo B', 'Oficina principal, galpão de tijolos B')),
  S(12, 'Cedar Ridge Station', 'cedar', 'ridge', 9, ['charger', 'helmets', 'cafe', 'covered'], L('Three-road junction with a rider lodge', 'Cruce de tres carreteras con refugio motero', 'Trevo de três estradas com abrigo para pilotos')),
  S(14, 'Observatory', 'observatory', 'ridge', 5, ['helmets', 'charger'], L('Visitor car park, dark-sky zone', 'Aparcamiento de visitantes, zona de cielo oscuro', 'Estacionamento de visitantes, zona de céu escuro')),
  S(15, 'Windmill Pass', 'windmill', 'ridge', 5, ['helmets', 'cafe'], L('Last coffee before the high road', 'Último café antes de la carretera alta', 'Último café antes da estrada alta')),
  S(16, 'Dry Creek', 'drycreek', 'ridge', 4, ['helmets'], L('Trailhead at the edge of the city', 'Inicio de sendero en el borde de la ciudad', 'Início de trilha na borda da cidade')),
  S(18, 'Falcon Saddle', 'falcon', 'ridge', 4, ['helmets', 'covered'], L('Wind-sheltered bays behind the ranger hut', 'Plazas al abrigo del viento tras la caseta forestal', 'Vagas abrigadas do vento atrás da guarita')),
  S(20, 'Red Mesa', 'mesa', 'ridge', 5, ['charger', 'helmets', 'cafe'], L('Viewpoint terrace facing west', 'Terraza mirador orientada al oeste', 'Terraço do mirante voltado para o oeste')),
  S(21, 'Quarry Gate', 'quarry', 'ridge', 5, ['workshop', 'helmets'], L('Next to the weighbridge, watch for trucks', 'Junto a la báscula, atención a los camiones', 'Ao lado da balança, atenção aos caminhões')),
  S(22, 'Saltpan', 'saltpan', 'ridge', 6, ['charger', 'helmets'], L('Flat pull-in beside the salt works', 'Explanada junto a las salinas', 'Área plana ao lado das salinas')),
  S(24, 'Eastgate', 'eastgate', 'ridge', 6, ['charger', 'workshop', 'cafe'], L('Truck stop at the regional border', 'Área de servicio en el límite regional', 'Posto de estrada na divisa regional')),
]
export const stationById = new Map(STATIONS.map((s) => [s.id, s]))

export interface Landmark { id: string; name: Localized; x: number; y: number }
export const LANDMARKS: Landmark[] = [
  { id: 'lighthouse', name: L('Cape Lantern lighthouse', 'Faro de Cape Lantern', 'Farol de Cape Lantern'), x: 425, y: 130 },
  { id: 'ferry', name: L('Ferry terminal', 'Terminal del ferry', 'Terminal da balsa'), x: 405, y: 935 },
  { id: 'botanic', name: L('Botanical garden', 'Jardín botánico', 'Jardim botânico'), x: 835, y: 1440 },
  { id: 'market', name: L('Market hall', 'Mercado central', 'Mercado municipal'), x: 665, y: 1195 },
  { id: 'telescope', name: L('Ridge telescope', 'Telescopio de la cresta', 'Telescópio da serra'), x: 1050, y: 300 },
  { id: 'needles', name: L('The Needles rock towers', 'Torres de roca Las Agujas', 'Torres de pedra As Agulhas'), x: 1530, y: 560 },
  { id: 'canyon', name: L('Copper Canyon rim', 'Borde del Cañón del Cobre', 'Borda do Cânion do Cobre'), x: 1790, y: 850 },
  { id: 'saltworks', name: L('Salt works', 'Salinas', 'Salinas'), x: 1590, y: 1610 },
]

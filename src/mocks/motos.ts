import type { Category, Localized, Moto, MotoStatus } from '../types'
import { MODELS } from './models'

type Row = [code: number, model: string, cat: Category, energy: number, station: number | null, status: MotoStatus, helmets: number, rate: number, odo: number, serviceIn: number, en: string, es: string, pt: string]

const rows: Row[] = [
  [2841, 'Honda CG 150 Titan', 'urban', 74, null, 'riding', 2, 0.24, 8420, 1580, 'Front tyre replaced last week, still scrubbing in.', 'Neumático delantero cambiado la semana pasada, aún en rodaje.', 'Pneu dianteiro trocado na semana passada, ainda em amaciamento.'],
  [2207, 'Honda CG 150 Titan', 'urban', 91, 12, 'available', 1, 0.24, 12960, 940, 'Clutch lever sits a little far out for small hands.', 'La maneta de embrague queda algo lejos para manos pequeñas.', 'O manete de embreagem fica um pouco longe para mãos pequenas.'],
  [3110, 'Yamaha Ténéré 700', 'adventure', 88, 12, 'available', 2, 0.46, 21340, 660, 'Hand guards and crash bars fitted, 50/50 tyres.', 'Con cubremanos y defensas, neumáticos 50/50.', 'Com protetores de mão e de motor, pneus 50/50.'],
  [3118, 'Yamaha Ténéré 700', 'adventure', 62, 12, 'available', 1, 0.46, 18705, 2210, 'Rear preload set for a passenger.', 'Precarga trasera ajustada para acompañante.', 'Pré-carga traseira ajustada para garupa.'],
  [4402, 'Honda Gold Wing', 'touring', 79, 12, 'available', 2, 0.58, 30110, 3900, 'Heated grips and 60 L of side cases.', 'Puños calefactables y 60 L de maletas laterales.', 'Manoplas aquecidas e 60 L de malas laterais.'],
  [3125, 'Royal Enfield Himalayan 450', 'adventure', 34, 12, 'maintenance', 1, 0.38, 26480, 0, 'Chain at its wear limit, replacement on order.', 'Cadena en el límite de desgaste, recambio pedido.', 'Corrente no limite de desgaste, reposição encomendada.'],
  [1503, 'Vespa Elettrica', 'scooter', 96, 2, 'available', 2, 0.18, 4310, 3690, 'Swapped to a new battery pack in autumn.', 'Batería renovada en otoño.', 'Bateria nova instalada no outono.'],
  [1511, 'Vespa Elettrica', 'scooter', 48, 2, 'available', 1, 0.18, 6120, 1880, 'Under-seat space fits one open-face helmet.', 'Bajo el asiento cabe un casco abierto.', 'Sob o banco cabe um capacete aberto.'],
  [2214, 'KTM 200 Duke', 'urban', 67, 2, 'reserved', 1, 0.27, 9875, 125, 'Service due soon, brakes checked on Monday.', 'Revisión próxima, frenos comprobados el lunes.', 'Revisão próxima, freios conferidos na segunda.'],
  [1520, 'SEAT MÓ 125', 'scooter', 83, 4, 'available', 2, 0.22, 2980, 5020, 'Reverse gear helps on the market ramp.', 'La marcha atrás ayuda en la rampa del mercado.', 'A marcha a ré ajuda na rampa do mercado.'],
  [2230, 'Honda CG 150 Titan', 'urban', 55, 4, 'available', 1, 0.24, 15230, 770, 'Small scratch on the left mirror, reported.', 'Pequeño arañazo en el espejo izquierdo, ya reportado.', 'Pequeno risco no retrovisor esquerdo, já registrado.'],
  [1527, 'Vespa Elettrica', 'scooter', 12, 7, 'maintenance', 1, 0.18, 7740, 260, 'Held for charging after a deep discharge.', 'Retenida para carga tras una descarga profunda.', 'Retida para recarga após descarga profunda.'],
  [1533, 'Honda PCX 125', 'scooter', 71, 7, 'available', 2, 0.2, 11050, 950, 'The under-seat bay takes a full-face helmet.', 'Bajo el asiento cabe un casco integral.', 'Sob o banco cabe um capacete fechado.'],
  [2246, 'KTM 200 Duke', 'urban', 89, 7, 'available', 1, 0.27, 5630, 2370, 'Short brake lever fitted, new pads in front.', 'Maneta de freno corta y pastillas nuevas delante.', 'Manete de freio curto e pastilhas novas na frente.'],
  [1540, 'SEAT MÓ 125', 'scooter', 64, 9, 'available', 1, 0.22, 5210, 2790, 'Regenerative braking set to strong.', 'Frenada regenerativa en nivel alto.', 'Frenagem regenerativa no nível forte.'],
  [2251, 'BMW CE 02', 'urban', 77, 9, 'available', 2, 0.29, 3390, 4610, 'Silent start: check the ready light first.', 'Arranque silencioso: mira antes la luz de lista.', 'Partida silenciosa: confira antes a luz de pronta.'],
  [2259, 'BMW CE 02', 'urban', 41, 11, 'available', 1, 0.29, 7025, 975, 'Charging port cover is stiff in the cold.', 'La tapa del puerto de carga va dura con frío.', 'A tampa da tomada de recarga fica dura no frio.'],
  [3133, 'Royal Enfield Himalayan 450', 'adventure', 93, 11, 'available', 2, 0.38, 14200, 1800, 'Fresh from the workshop with new fork seals.', 'Recién salida del taller con retenes nuevos.', 'Recém-saída da oficina com retentores novos.'],
  [4409, 'Honda Gold Wing', 'touring', 22, 11, 'maintenance', 2, 0.58, 41870, 0, 'Front brake bleed scheduled for tomorrow.', 'Purga del freno delantero prevista para mañana.', 'Sangria do freio dianteiro marcada para amanhã.'],
  [1548, 'Honda PCX 125', 'scooter', 86, 5, 'available', 2, 0.2, 8890, 1110, 'Tall screen keeps the sea spray off.', 'La pantalla alta protege del rocío del mar.', 'A bolha alta protege da maresia.'],
  [1552, 'Vespa Elettrica', 'scooter', 58, 5, 'available', 1, 0.18, 5475, 2525, 'Phone mount fits devices up to 6.7 inches.', 'Soporte para móviles de hasta 6,7 pulgadas.', 'Suporte para celulares de até 6,7 polegadas.'],
  [4415, 'Suzuki V-Strom 650', 'touring', 81, 5, 'available', 2, 0.49, 16790, 5210, 'Low seat fitted, 785 mm.', 'Asiento bajo instalado, 785 mm.', 'Banco baixo instalado, 785 mm.'],
  [2263, 'KTM 200 Duke', 'urban', 73, 6, 'available', 1, 0.27, 10440, 1560, 'Rinse after coastal rides, salt builds up fast.', 'Enjuagar tras rutas costeras, la sal se acumula rápido.', 'Enxágue após rotas costeiras, o sal acumula rápido.'],
  [4421, 'Suzuki V-Strom 650', 'touring', 69, 1, 'available', 2, 0.49, 22310, 1690, 'Centre stand squeaks, no effect on riding.', 'El caballete central chirría, no afecta a la marcha.', 'O cavalete central range, sem efeito na pilotagem.'],
  [3140, 'Royal Enfield Himalayan 450', 'adventure', 52, 3, 'available', 1, 0.38, 19930, 70, 'Service light will come on within 70 km.', 'El aviso de revisión saltará en 70 km.', 'A luz de revisão acende em até 70 km.'],
  [1560, 'Honda PCX 125', 'scooter', 39, 8, 'available', 1, 0.2, 13660, 340, 'Fuel up at the quay, the next pump is Foundry.', 'Reposta en el muelle, el siguiente surtidor es Foundry.', 'Abasteça no cais, a próxima bomba é em Foundry.'],
  [3152, 'Yamaha Ténéré 700', 'adventure', 95, 14, 'available', 2, 0.46, 9120, 2880, 'Auxiliary lamps wired to the high beam.', 'Faros auxiliares conectados a las largas.', 'Faróis auxiliares ligados ao farol alto.'],
  [2270, 'Honda CG 150 Titan', 'urban', 44, 15, 'available', 1, 0.24, 17480, 520, 'Chain lubed after every ridge run.', 'Cadena engrasada tras cada ruta de sierra.', 'Corrente lubrificada a cada rota de serra.'],
  [3161, 'Royal Enfield Himalayan 450', 'adventure', 78, 15, 'available', 2, 0.38, 12015, 3985, 'Skid plate dented but solid.', 'Cubrecárter abollado pero firme.', 'Protetor de cárter amassado, mas firme.'],
  [2278, 'KTM 200 Duke', 'urban', 60, 16, 'available', 1, 0.27, 8230, 1770, 'Rear rack rated for 7 kg.', 'Portaequipajes trasero para 7 kg.', 'Bagageiro traseiro para até 7 kg.'],
  [3170, 'Yamaha Ténéré 700', 'adventure', 66, 18, 'available', 2, 0.46, 27650, 1350, 'Strong crosswinds here, keep luggage light.', 'Viento lateral fuerte aquí, lleva poco equipaje.', 'Vento lateral forte aqui, leve pouca bagagem.'],
  [4430, 'Honda Gold Wing', 'touring', 90, 20, 'available', 2, 0.58, 18220, 4780, 'Cruise control works above 50 km/h.', 'El control de crucero funciona desde 50 km/h.', 'O piloto automático funciona acima de 50 km/h.'],
  [3177, 'Royal Enfield Himalayan 450', 'adventure', 47, 20, 'available', 1, 0.38, 15540, 460, 'Air filter cleaned after the last dust storm.', 'Filtro de aire limpio tras la última tormenta de polvo.', 'Filtro de ar limpo após a última tempestade de poeira.'],
  [3184, 'Yamaha Ténéré 700', 'adventure', 72, 21, 'available', 1, 0.46, 24090, 2910, 'Tyres at 4 mm, fine for the gravel spur.', 'Neumáticos a 4 mm, aptos para el ramal de grava.', 'Pneus com 4 mm, bons para o ramal de cascalho.'],
  [2285, 'BMW CE 02', 'urban', 100, 22, 'available', 2, 0.29, 1240, 6760, 'Newest unit in the fleet.', 'La unidad más nueva de la flota.', 'A unidade mais nova da frota.'],
  [4436, 'Suzuki V-Strom 650', 'touring', 57, 22, 'available', 1, 0.49, 28900, 1100, 'Left case lock needs a firm push.', 'El cierre de la maleta izquierda pide un empujón firme.', 'A trava da mala esquerda pede um empurrão firme.'],
  [4441, 'Honda Gold Wing', 'touring', 84, 24, 'available', 2, 0.58, 35270, 730, 'Long-distance unit with a 12 V socket.', 'Unidad de larga distancia con toma de 12 V.', 'Unidade de longa distância com tomada 12 V.'],
  [3191, 'Royal Enfield Himalayan 450', 'adventure', 29, 24, 'available', 1, 0.38, 22640, 1360, 'Low tank, but the pump is right next to the bays.', 'Depósito bajo, pero el surtidor está junto a las plazas.', 'Tanque baixo, mas a bomba fica ao lado das vagas.'],
]

export const seedMotos = (): Moto[] => rows.map(([code, model, category, energy, st, status, helmets, ratePerMin, odometerKm, serviceInKm, en, es, pt]) => ({
  id: `mt-${code}`, code, model, category, engine: MODELS[model].engine, power: MODELS[model].engine.includes('kW') ? 'electric' : 'fuel', energy, fullRangeKm: MODELS[model].rangeKm,
  stationId: st === null ? null : `st-${String(st).padStart(2, '0')}`, status, helmets, ratePerMin, odometerKm, serviceInKm, note: { en, es, pt } satisfies Localized,
}))

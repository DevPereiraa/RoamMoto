import type { Category, Localized, Moto, MotoStatus } from '../types'

type Row = [code: number, model: string, cat: Category, engine: string, energy: number, range: number, station: number | null, status: MotoStatus, helmets: number, rate: number, odo: number, serviceIn: number, paint: string, en: string, es: string, pt: string]

const A = '#F6A623', W = '#E9E7E1', R = '#C8402F', G = '#5D6B4E', B = '#2F4B66', K = '#34363A', S = '#9FA6AB', T = '#2E7F7A'

const rows: Row[] = [
  [2841, 'Strada 150', 'urban', '150 cc', 74, 310, null, 'riding', 2, 0.24, 8420, 1580, A, 'Front tyre replaced last week, still scrubbing in.', 'Neumático delantero cambiado la semana pasada, aún en rodaje.', 'Pneu dianteiro trocado na semana passada, ainda em amaciamento.'],
  [2207, 'Strada 150', 'urban', '150 cc', 91, 310, 12, 'available', 1, 0.24, 12960, 940, K, 'Clutch lever sits a little far out for small hands.', 'La maneta de embrague queda algo lejos para manos pequeñas.', 'O manete de embreagem fica um pouco longe para mãos pequenas.'],
  [3110, 'Cordillera 700', 'adventure', '700 cc', 88, 420, 12, 'available', 2, 0.46, 21340, 660, G, 'Hand guards and crash bars fitted, 50/50 tyres.', 'Con cubremanos y defensas, neumáticos 50/50.', 'Com protetores de mão e de motor, pneus 50/50.'],
  [3118, 'Cordillera 700', 'adventure', '700 cc', 62, 420, 12, 'available', 1, 0.46, 18705, 2210, A, 'Rear preload set for a passenger.', 'Precarga trasera ajustada para acompañante.', 'Pré-carga traseira ajustada para garupa.'],
  [4402, 'Meridian GT', 'touring', '900 cc', 79, 480, 12, 'available', 2, 0.58, 30110, 3900, B, 'Heated grips and 60 L of side cases.', 'Puños calefactables y 60 L de maletas laterales.', 'Manoplas aquecidas e 60 L de malas laterais.'],
  [3125, 'Tracker 450', 'adventure', '450 cc', 34, 340, 12, 'maintenance', 1, 0.38, 26480, 0, R, 'Chain at its wear limit, replacement on order.', 'Cadena en el límite de desgaste, recambio pedido.', 'Corrente no limite de desgaste, reposição encomendada.'],
  [1503, 'Volta S', 'scooter', '4 kW', 96, 90, 2, 'available', 2, 0.18, 4310, 3690, W, 'Swapped to a new battery pack in autumn.', 'Batería renovada en otoño.', 'Bateria nova instalada no outono.'],
  [1511, 'Volta S', 'scooter', '4 kW', 48, 90, 2, 'available', 1, 0.18, 6120, 1880, T, 'Under-seat space fits one open-face helmet.', 'Bajo el asiento cabe un casco abierto.', 'Sob o banco cabe um capacete aberto.'],
  [2214, 'Lince 200', 'urban', '200 cc', 67, 290, 2, 'reserved', 1, 0.27, 9875, 125, R, 'Service due soon, brakes checked on Monday.', 'Revisión próxima, frenos comprobados el lunes.', 'Revisão próxima, freios conferidos na segunda.'],
  [1520, 'Volta Max', 'scooter', '8 kW', 83, 130, 4, 'available', 2, 0.22, 2980, 5020, A, 'Reverse gear helps on the market ramp.', 'La marcha atrás ayuda en la rampa del mercado.', 'A marcha a ré ajuda na rampa do mercado.'],
  [2230, 'Strada 150', 'urban', '150 cc', 55, 310, 4, 'available', 1, 0.24, 15230, 770, W, 'Small scratch on the left mirror, reported.', 'Pequeño arañazo en el espejo izquierdo, ya reportado.', 'Pequeno risco no retrovisor esquerdo, já registrado.'],
  [1527, 'Volta S', 'scooter', '4 kW', 12, 90, 7, 'maintenance', 1, 0.18, 7740, 260, K, 'Held for charging after a deep discharge.', 'Retenida para carga tras una descarga profunda.', 'Retida para recarga após descarga profunda.'],
  [1533, 'Pico 125', 'scooter', '125 cc', 71, 240, 7, 'available', 2, 0.2, 11050, 950, R, 'Flat floor, good for a weekly shop.', 'Suelo plano, ideal para la compra semanal.', 'Assoalho plano, bom para as compras da semana.'],
  [2246, 'Lince 200', 'urban', '200 cc', 89, 290, 7, 'available', 1, 0.27, 5630, 2370, K, 'Quick-shifter enabled on this unit only.', 'Única unidad con cambio rápido activado.', 'Única unidade com quickshifter ativo.'],
  [1540, 'Volta Max', 'scooter', '8 kW', 64, 130, 9, 'available', 1, 0.22, 5210, 2790, T, 'Regenerative braking set to strong.', 'Frenada regenerativa en nivel alto.', 'Frenagem regenerativa no nível forte.'],
  [2251, 'Strada E', 'urban', '11 kW', 77, 160, 9, 'available', 2, 0.29, 3390, 4610, W, 'Silent start: check the ready light first.', 'Arranque silencioso: mira antes la luz de lista.', 'Partida silenciosa: confira antes a luz de pronta.'],
  [2259, 'Strada E', 'urban', '11 kW', 41, 160, 11, 'available', 1, 0.29, 7025, 975, A, 'Charging port cover is stiff in the cold.', 'La tapa del puerto de carga va dura con frío.', 'A tampa da tomada de recarga fica dura no frio.'],
  [3133, 'Tracker 450', 'adventure', '450 cc', 93, 340, 11, 'available', 2, 0.38, 14200, 1800, G, 'Fresh from the workshop with new fork seals.', 'Recién salida del taller con retenes nuevos.', 'Recém-saída da oficina com retentores novos.'],
  [4409, 'Meridian GT', 'touring', '900 cc', 22, 480, 11, 'maintenance', 2, 0.58, 41870, 0, S, 'Front brake bleed scheduled for tomorrow.', 'Purga del freno delantero prevista para mañana.', 'Sangria do freio dianteiro marcada para amanhã.'],
  [1548, 'Pico 125', 'scooter', '125 cc', 86, 240, 5, 'available', 2, 0.2, 8890, 1110, W, 'Tall screen keeps the sea spray off.', 'La pantalla alta protege del rocío del mar.', 'A bolha alta protege da maresia.'],
  [1552, 'Volta S', 'scooter', '4 kW', 58, 90, 5, 'available', 1, 0.18, 5475, 2525, A, 'Phone mount fits devices up to 6.7 inches.', 'Soporte para móviles de hasta 6,7 pulgadas.', 'Suporte para celulares de até 6,7 polegadas.'],
  [4415, 'Costera 650', 'touring', '650 cc', 81, 450, 5, 'available', 2, 0.49, 16790, 5210, R, 'Low seat fitted, 785 mm.', 'Asiento bajo instalado, 785 mm.', 'Banco baixo instalado, 785 mm.'],
  [2263, 'Lince 200', 'urban', '200 cc', 73, 290, 6, 'available', 1, 0.27, 10440, 1560, B, 'Rinse after coastal rides, salt builds up fast.', 'Enjuagar tras rutas costeras, la sal se acumula rápido.', 'Enxágue após rotas costeiras, o sal acumula rápido.'],
  [4421, 'Costera 650', 'touring', '650 cc', 69, 450, 1, 'available', 2, 0.49, 22310, 1690, S, 'Centre stand squeaks, no effect on riding.', 'El caballete central chirría, no afecta a la marcha.', 'O cavalete central range, sem efeito na pilotagem.'],
  [3140, 'Tracker 450', 'adventure', '450 cc', 52, 340, 3, 'available', 1, 0.38, 19930, 70, A, 'Service light will come on within 70 km.', 'El aviso de revisión saltará en 70 km.', 'A luz de revisão acende em até 70 km.'],
  [1560, 'Pico 125', 'scooter', '125 cc', 39, 240, 8, 'available', 1, 0.2, 13660, 340, K, 'Fuel up at the quay, the next pump is Foundry.', 'Reposta en el muelle, el siguiente surtidor es Foundry.', 'Abasteça no cais, a próxima bomba é em Foundry.'],
  [3152, 'Cordillera 700', 'adventure', '700 cc', 95, 420, 14, 'available', 2, 0.46, 9120, 2880, W, 'Auxiliary lamps wired to the high beam.', 'Faros auxiliares conectados a las largas.', 'Faróis auxiliares ligados ao farol alto.'],
  [2270, 'Strada 150', 'urban', '150 cc', 44, 310, 15, 'available', 1, 0.24, 17480, 520, T, 'Jetted for altitude, idles high at sea level.', 'Carburada para altura, ralentí alto a nivel del mar.', 'Regulada para altitude, marcha lenta alta no nível do mar.'],
  [3161, 'Tracker 450', 'adventure', '450 cc', 78, 340, 15, 'available', 2, 0.38, 12015, 3985, R, 'Skid plate dented but solid.', 'Cubrecárter abollado pero firme.', 'Protetor de cárter amassado, mas firme.'],
  [2278, 'Lince 200', 'urban', '200 cc', 60, 290, 16, 'available', 1, 0.27, 8230, 1770, A, 'Rear rack rated for 7 kg.', 'Portaequipajes trasero para 7 kg.', 'Bagageiro traseiro para até 7 kg.'],
  [3170, 'Cordillera 700', 'adventure', '700 cc', 66, 420, 18, 'available', 2, 0.46, 27650, 1350, B, 'Strong crosswinds here, keep luggage light.', 'Viento lateral fuerte aquí, lleva poco equipaje.', 'Vento lateral forte aqui, leve pouca bagagem.'],
  [4430, 'Meridian GT', 'touring', '900 cc', 90, 480, 20, 'available', 2, 0.58, 18220, 4780, K, 'Cruise control works above 50 km/h.', 'El control de crucero funciona desde 50 km/h.', 'O piloto automático funciona acima de 50 km/h.'],
  [3177, 'Tracker 450', 'adventure', '450 cc', 47, 340, 20, 'available', 1, 0.38, 15540, 460, W, 'Air filter cleaned after the last dust storm.', 'Filtro de aire limpio tras la última tormenta de polvo.', 'Filtro de ar limpo após a última tempestade de poeira.'],
  [3184, 'Cordillera 700', 'adventure', '700 cc', 72, 420, 21, 'available', 1, 0.46, 24090, 2910, R, 'Tyres at 4 mm, fine for the gravel spur.', 'Neumáticos a 4 mm, aptos para el ramal de grava.', 'Pneus com 4 mm, bons para o ramal de cascalho.'],
  [2285, 'Strada E', 'urban', '11 kW', 100, 160, 22, 'available', 2, 0.29, 1240, 6760, T, 'Newest unit in the fleet.', 'La unidad más nueva de la flota.', 'A unidade mais nova da frota.'],
  [4436, 'Costera 650', 'touring', '650 cc', 57, 450, 22, 'available', 1, 0.49, 28900, 1100, A, 'Left case lock needs a firm push.', 'El cierre de la maleta izquierda pide un empujón firme.', 'A trava da mala esquerda pede um empurrão firme.'],
  [4441, 'Meridian GT', 'touring', '900 cc', 84, 480, 24, 'available', 2, 0.58, 35270, 730, W, 'Long-distance unit with a 12 V socket.', 'Unidad de larga distancia con toma de 12 V.', 'Unidade de longa distância com tomada 12 V.'],
  [3191, 'Tracker 450', 'adventure', '450 cc', 29, 340, 24, 'available', 1, 0.38, 22640, 1360, K, 'Low tank, but the pump is right next to the bays.', 'Depósito bajo, pero el surtidor está junto a las plazas.', 'Tanque baixo, mas a bomba fica ao lado das vagas.'],
]

export const seedMotos = (): Moto[] => rows.map(([code, model, category, engine, energy, fullRangeKm, st, status, helmets, ratePerMin, odometerKm, serviceInKm, paint, en, es, pt]) => ({
  id: `mt-${code}`, code, model, category, engine, power: engine.includes('kW') ? 'electric' : 'fuel', energy, fullRangeKm,
  stationId: st === null ? null : `st-${String(st).padStart(2, '0')}`, status, helmets, ratePerMin, odometerKm, serviceInKm, paint, note: { en, es, pt } satisfies Localized,
}))

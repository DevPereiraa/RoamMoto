// World is 2400 x 1800 units, 1 unit = 2.5 m (6.0 x 4.5 km).
export const WORLD = { w: 2400, h: 1800 }

// Rotated street grid of the city. Shared by the painter and the road router.
export const CITY = { cx: 790, cy: 1330, rx: 330, ry: 285, angle: -0.14, bx: 58, by: 46, street: 9 }

export const NODES = {
  lantern: [470, 170], gull: [455, 520], marina: [450, 900], harbor: [470, 1225], quay: [560, 1660],
  oldtown: [640, 1165], king: [800, 1345], exchange: [905, 1150], alameda: [985, 1500], foundry: [690, 1530],
  observatory: [1010, 350], windmill: [880, 720], drycreek: [1180, 1190],
  cedar: [1330, 500], falcon: [1720, 330], mesa: [2010, 720], quarry: [1880, 1160],
  saltpan: [1540, 1560], eastgate: [2210, 1480], juniper: [1420, 1010],
  j1: [1345, 790], j2: [1630, 700], j3: [1632, 968], j4: [1130, 880], j5: [1228, 1545], j6: [2115, 350], j7: [700, 300],
  j8: [1490, 690], j9: [1965, 1378], j10: [876, 630],
}

export const EDGES = [
  ['lantern', 'gull'], ['gull', 'marina'], ['marina', 'harbor'], ['harbor', 'quay'], ['lantern', 'j7'], ['j7', 'observatory'],
  ['gull', 'windmill'], ['marina', 'windmill'], ['j7', 'j10'], ['j10', 'windmill'],
  ['harbor', 'oldtown'], ['oldtown', 'king'], ['oldtown', 'exchange'], ['exchange', 'king'], ['king', 'alameda'], ['king', 'foundry'],
  ['foundry', 'quay'], ['foundry', 'alameda'], ['exchange', 'drycreek'], ['marina', 'oldtown'],
  ['windmill', 'j4'], ['j4', 'drycreek'], ['j4', 'j1'], ['observatory', 'j10'], ['observatory', 'cedar'],
  ['cedar', 'j1'], ['j1', 'juniper'], ['cedar', 'falcon'], ['cedar', 'j8'], ['j1', 'j8'], ['j8', 'j2'], ['j2', 'falcon'], ['j2', 'j3'], ['j2', 'mesa'],
  ['juniper', 'j3'], ['juniper', 'drycreek'], ['juniper', 'saltpan'], ['j3', 'quarry'], ['quarry', 'mesa'], ['quarry', 'j9'],
  ['saltpan', 'j9'], ['j9', 'eastgate'], ['saltpan', 'j5'], ['j5', 'alameda'], ['drycreek', 'j5'],
  ['falcon', 'j6'], ['j6', 'mesa'],
]

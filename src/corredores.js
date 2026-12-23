// Mosaico 1936 (0,5 m/px). Solo intervalos medidos. Procedencia y tolerancias en docs/corredores.md.
export const salidas = [
  [
    'agua-salud',
    'Carretera de La Guaira',
    1911,
    9,
    [
      [4655, 4875],
      [4735, 4940],
      [4840, 4995],
      [4965, 5080],
      [5090, 5120],
      [5180, 5130],
      [5380, 5185],
      [5450, 5200],
      [5550, 5245],
      [5650, 5275],
      [5820, 5280],
      [5940, 5318],
      [6050, 5310],
      [6190, 5350],
    ],
  ],
  [
    'sucre-plaza-la-libertad',
    'Avenida Sucre (Plaza La Libertad)',
    1936,
    9.5,
    [
      // Desde la Plaza La Libertad: doce perfiles de 1936 en docs/sucre-catia-plaza-275.md.
      [2275, 4411],
      [2400, 4438],
      [2500, 4461],
      [2600, 4480],
      [2838, 4530.5],
    ],
  ],
  // Al este se ensancha. Treinta y dos perfiles de 1936 en docs/calles-del-plano-275.md.
  ['sucre', 'Avenida Sucre', 1936, 11.5, [
    [2838, 4530.5], [3215, 4602], [3402, 4646.5], [3537, 4687.5], [3680, 4752.5], [3786, 4807.5], [3838, 4827],
    [3927, 4850], [4061, 4877.5], [4200, 4906],
  ]],
  // Hacia Agua Salud el plano la dibuja más ancha. Catorce perfiles de 1936 en docs/sucre-agua-salud-275.md.
  [
    'sucre-nacimiento',
    'Avenida Sucre (El Nacimiento)',
    1936,
    12,
    [[4200, 4906], [4243, 4913.5], [4290, 4921], [4350, 4928], [4395, 4932], [4475, 4938], [4580, 4943]],
  ],
  ['sucre-alcabala', 'Avenida Sucre (Alcabala)', 1936, 16, [[4580, 4940], [4650, 4949]]],
  // DCN 1936. La boca entre x 4675 y x 4725 se interpola siguiendo el frente norte.
  ['sucre-curva', 'Avenida Sucre (curva de Alcabala)', 1936, 14, [
    [4650, 4949], [4653.5, 4949.45], [4665, 4949.75], [4675, 4952.75], [4681, 4955.05], [4685, 4956],
  ]],
  ['sucre-agua-salud', 'Avenida Sucre (hacia Agua Salud)', 1936, 16, [
    [4685, 4956], [4725, 4965.5], [4775, 4975.25], [4790, 4980], [4810, 4987.5], [4820, 4990.5], [4840, 4996],
  ]],
  // Dos cuadras interiores de Nueva Caracas. Secciones y error en docs/avenida-espana-seccion.md.
  ['espana-central', 'Avenida España', 1936, 12.7,
    [[1965,5160],[1956,5200],[1946,5240],[1942,5260],[1929,5320],[1919,5360],[1912,5400]]],
  // De la placita Diego de Losada a Las Tinajitas. Perfiles de 1936 en docs/las-tinajitas-275.md.
  ['sucre-diego-de-losada', 'Avenida Sucre (Diego de Losada)', 1936, 10.5, [
    [6195, 5320], [6253, 5350], [6311.5, 5381], [6379, 5427], [6408, 5451], [6453.5, 5486], [6480.5, 5508],
    [6523.5, 5541], [6552.5, 5555.5], [6601, 5561], [6676, 5569], [6770, 5583.5], [6825, 5602.5],
  ]],
  // Al oeste de Las Tinajitas, más angosta. Seis perfiles de 1936 en docs/sucre-tinajitas-oeste-275.md.
  [
    'sucre-tinajitas-oeste',
    'Avenida Sucre (Las Tinajitas, oeste)',
    1936,
    11,
    [[6825, 5602.5], [6870, 5616], [6925, 5632], [6950, 5639], [6960, 5640]],
  ],
  [
    'sucre-tinajitas',
    'Avenida Sucre (Las Tinajitas)',
    1936,
    12.5,
    [[6960, 5640], [7007, 5654], [7053, 5669]],
  ],
  [
    'san-martin',
    'Avenida San Martín',
    1936,
    13.5,
    [
      // Desde la esquina de Alcabala: veinticinco perfiles de 1936 en docs/san-martin-alcabala-275.md.
      [5500, 8986],
      [5400, 9023],
      [5300, 9060.25],
      [5200, 9096.5],
    ],
  ],
  // Frente al Instituto Luis Razetti, hasta la plazoleta. Veintiún perfiles de 1936 en docs/san-martin-plazoleta-275.md.
  [
    'san-martin-razetti',
    'Avenida San Martín (Instituto Luis Razetti)',
    1936,
    12,
    [[5200, 9096.5], [5100, 9138], [5000, 9180.5], [4950, 9202]],
  ],
  // Al oeste de la plazoleta, la calle angosta y su curva. Diecisiete perfiles de 1936 en docs/san-martin-suroeste-275.md.
  [
    'san-martin-suroeste',
    'Avenida San Martín (suroeste)',
    1936,
    11,
    [[4790, 9272.5], [4700, 9316.75], [4550, 9388.25], [4500, 9419.75], [4450, 9459.75], [4400, 9503], [4375, 9524.75], [4355, 9541], [4333.5, 9558.5]],
  ],
  // La salida a La Vega. Setenta y cinco perfiles de 1936 en docs/calles-del-plano-275.md.
  ['vega', 'Sur Ocho', 1936, 11.5, [
    [5830, 8815.2], [6114.1, 8745.3], [6144.9, 8735.8], [6203.9, 8711.8], [6248.1, 8690.1], [6296.1, 8657.1],
    [6384, 8590], [6459.4, 8527.3], [6532, 8432.2], [6561.1, 8401.1], [6668.1, 8330.1], [6690, 8315.6],
  ]],
]

// Espacios abiertos que el plano dibuja en una avenida y que no son una franja: [id, nombre, año, [contorno, ...huecos]],
// cada anillo en píxeles del mosaico de 1936, por el medio de las líneas del plano.
export const plazoletas = [
  // De x 4790 (cuello oeste, donde sale la franja de 11 m) a x 4950 (cuello este, donde llega la de 12 m). El hueco es
  // el cuadrado sin rótulo del medio. Lectura en docs/san-martin-plazoleta-275.md.
  [
    'san-martin',
    'Plazoleta de la avenida San Martín',
    1936,
    [
      [
        [4790, 9261], [4800, 9247], [4810, 9231], [4820, 9218], [4830, 9210], [4840, 9203.5], [4850, 9198.5],
        [4860, 9194.5], [4870, 9190.5], [4880, 9189], [4890, 9187.5], [4900, 9188], [4910, 9190], [4920, 9192.5],
        [4930, 9195], [4940, 9192.5], [4950, 9188.5],
        [4950, 9215.5], [4940, 9222.5], [4930, 9237], [4920, 9248.5], [4910, 9258.5], [4900, 9266.5], [4890, 9272.5],
        [4880, 9277], [4870, 9281], [4860, 9284], [4840, 9287.5], [4830, 9287], [4820, 9284.5], [4810, 9282.5],
        [4800, 9280.5], [4790, 9284],
      ],
      [[4871.3, 9224.2], [4880.3, 9239.7], [4865.3, 9247.5], [4856.2, 9232]],
    ],
  ],
]

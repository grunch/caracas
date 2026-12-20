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
    'sucre',
    'Avenida Sucre',
    1936,
    9.5,
    [
      // Desde la Plaza La Libertad: doce perfiles de 1936 en docs/sucre-catia-plaza-275.md.
      [2275, 4411],
      [2400, 4438],
      [2600, 4484],
      [2800, 4522],
      [3200, 4602],
      [3470, 4664],
      [3600, 4720],
      [3820, 4820],
      [4000, 4862],
      [4200, 4913],
    ],
  ],
  // Hacia Agua Salud el plano la dibuja más ancha. Catorce perfiles de 1936 en docs/sucre-agua-salud-275.md.
  [
    'sucre-nacimiento',
    'Avenida Sucre (El Nacimiento)',
    1936,
    12,
    [[4225, 4914], [4290, 4921], [4350, 4928], [4395, 4932], [4475, 4938], [4580, 4943]],
  ],
  ['sucre-alcabala', 'Avenida Sucre (Alcabala)', 1936, 16, [[4580, 4940], [4650, 4949]]],
  // Dos cuadras interiores de Nueva Caracas. Secciones y error en docs/avenida-espana-seccion.md.
  ['espana-central', 'Avenida España', 1936, 12.7,
    [[1965,5160],[1956,5200],[1946,5240],[1942,5260],[1929,5320],[1919,5360],[1912,5400]]],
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
    16,
    [
      // Desde la esquina de Alcabala: tres perfiles de 1936 en docs/san-martin-alcabala-275.md.
      [5500, 8991],
      [5400, 9027],
      [5300, 9062],
      [5200, 9090],
      [5000, 9182],
      [4790, 9288],
    ],
  ],
  // Al oeste de la plazoleta, la calle angosta y su curva. Diecisiete perfiles de 1936 en docs/san-martin-suroeste-275.md.
  [
    'san-martin-suroeste',
    'Avenida San Martín (suroeste)',
    1936,
    11,
    [[4790, 9272.5], [4700, 9316.75], [4550, 9388.25], [4500, 9419.75], [4450, 9459.75], [4400, 9503], [4375, 9524.75], [4355, 9537]],
  ],
  [
    'vega',
    'Salida a La Vega',
    1936,
    13,
    [
      [5830, 8815],
      [6080, 8756],
      [6240, 8697],
      [6340, 8628],
      [6458, 8530],
      [6556, 8414],
      [6670, 8314],
    ],
  ],
]

// Un punto de visita por tramo. Los ejes enteros se quedan en el worker.
// tests/unit/destinos-viales.test.js contrasta estos píxeles con cada polilínea.
const puntos = {
  'salida-agua-salud': [5450, 5200],
  'salida-sucre': [3215, 4602],
  'salida-sucre-plaza-la-libertad': [2400, 4438],
  'salida-sucre-diego-de-losada': [6311.5, 5381],
  'salida-vega': [6248.1, 8690.1],
  'salida-sucre-nacimiento': [4395, 4932],
  'salida-sucre-alcabala': [4650, 4949],
  'salida-sucre-curva': [4665, 4949.75],
  'salida-sucre-agua-salud': [4775, 4975.25],
  'salida-espana-central': [1942, 5260],
  'salida-sucre-tinajitas-oeste': [6925, 5632],
  'salida-sucre-tinajitas': [7007, 5654],
  'salida-san-martin': [5300, 9060.25],
  'salida-san-martin-razetti': [5000, 9180.5],
  'salida-san-martin-suroeste': [4450, 9459.75],
  'plazoleta-san-martin': [4880, 9208],
  'tranvias-1889': [7878, 7826],
  'tranvias-1911': [6789, 9959],
  'tranvia-la-pastora': [8309.9, 5212.4],
  'tranvias-dcn': [9380.8, 5189],
}

export function destinosViales(h) {
  const punto = puntos[h?.id]
  if (Array.isArray(punto)) return [{ ...h, x: punto[0], y: punto[1], aproximado: true }]
  if (h?.id === 'caminos-1889') return [
    { ...h, id: 'camino-viejo-la-guaira', nombre: 'Camino viejo de La Guaira', x: 7720, y: 3700, aproximado: true },
    { ...h, id: 'camino-de-petare', nombre: 'Camino de Petare', x: 14410, y: 8043.3, aproximado: true },
  ]
  if (h?.id !== 'lineas-ferrocarril') return [h]
  const vias = (id, nombre, puntos) => puntos.map(([x, y], i) => ({
    id: id + '-' + (i + 3), nombre, x, y, aproximado: true, nace: i + 3, muere: i === 2 ? 0 : i + 4,
  }))
  return [
    ...vias('via-central', 'Vía del Ferrocarril Central', [[13978, 7678], [14069, 7835], [14612, 8034]]),
    ...vias('via-guaira', 'Vía del Ferrocarril de La Guaira', [[6764, 5841], [5858, 5363], [2987, 4873]]),
    ...vias('via-gran', 'Traza del Gran Ferrocarril', [[6815, 6834], [6878, 6764], [6427, 8165]]),
    { id: 'via-valle', nombre: 'Vía del Ferrocarril del Valle', x: 9198, y: 10002, nace: 3, muere: 4, aproximado: true },
  ]
}

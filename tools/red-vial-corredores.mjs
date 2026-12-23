import { EJE_CANDELARIA_1843, EJE_VALLE_1843 } from '../src/hitos/datos/candelaria-1843.js'
import { VIAS_1889 } from '../src/hitos/datos/ferrocarriles-vias-1889.js'
import { VIAS_1911 } from '../src/hitos/datos/ferrocarriles-vias-1911.js'
import { etapaDePlano, SISTEMA_RED, VERSION_RED } from './red-vial-lib.mjs'
import { salidas } from '../src/corredores.js'
import { EJES_CAMINOS_1889 } from '../src/hitos/datos/caminos-1889.js'
import { VIAS } from '../src/hitos/datos/ferrocarriles-vias.js'
import { EJES } from '../src/hitos/datos/tranvias-vias.js'
import { EJES_1889 } from '../src/hitos/datos/tranvias-vias-1889.js'
import { ejesDCN } from '../src/hitos/datos/tranvias-dcn.js'
import { CIERRAN_ANTES_DE_1946 } from '../src/hitos/datos/tranvias-red-1936.js'
import { EJE_LA_PASTORA } from '../src/hitos/datos/tranvia-la-pastora.js'

// Un eje cartografiado no prueba servicio. Se conserva la polilínea original incluso donde el visor corta por agua.
export function transporte(fuentes, atlas) {
  const tramos = []
  function agregar(id, tipo, puntos, años, nota, ancho_m = null, nombre = null) {
    const etapas = años.map((anio) =>
      etapaDePlano(fuentes, anio, {
        puntos,
        ancho_m,
        nombre,
        error_m: null,
        certeza: 'inferida',
        estado: id.startsWith("linea:gran-ferrocarril:1889:") ? "obra" : "existente",
        fuentes: [...new Set(['plano' + anio, 'plano' + años[0]])],
      }),
    )
    const procedencia = { nota }
    if (ancho_m !== null) procedencia.intervalo_estimado_m = [ancho_m - 2, ancho_m + 2]
    if (tipo === 'ferrocarril')
      procedencia.radios_locales_m = puntos.slice(1, -1).map((b, i) => radioLocal(puntos[i], b, puntos[i + 2]))
    tramos.push({ id, tipo, nota, procedencia, etapas })
  }
  // Alcance general de cada camino. La geometría parcial se registra aparte, salvo la de 1843 (Catia y Sabana Grande,
  // docs/caminos-1843.md), que solo tiene la etapa del catálogo.
  for (const t of atlas.tramos.filter((t) => t.id.startsWith('camino:') && t.id !== 'camino:carretera-la-guaira')) {
    tramos.push({
      id: t.id,
      tipo: 'camino',
      procedencia: { archivo: 'docs/evidencias/caminos-avenidas.json', id: t.id, clase: t.tipo },
      etapas: t.etapas.filter((e) => !e.medible || t.id === 'camino:catia' || e.anio === 1843),
    })
  }
  agregar(
    'nueva-caracas:espana',
    'avenida',
    [
      [2121, 4522],
      [2004, 5010],
      [1887, 5530],
      [1778, 6015],
    ],
    [1936, 1946],
    'DCN, entre las dos plazas. docs/corredores.md',
    null,
    'Avenida España',
  )
  agregar(
    'candelaria:1843',
    'calle',
    EJE_CANDELARIA_1843,
    [1843],
    'Doble trazo de Jesurún: de la cuadra anterior a la x hacia f, hasta la margen oeste. docs/candelaria-1843.md',
  )
  agregar('acceso-valle:1843', 'calle', EJE_VALLE_1843, [1843],
    'Calle delimitada por dos fachadas hasta la w junto a la cuadra 156. docs/candelaria-1843.md')
  for (const [id, nombre, año, ancho, eje] of salidas)
    agregar(
      'salida:' + id,
      nombre.startsWith('Avenida') ? 'avenida' : 'carretera',
      eje,
      año === 1911 ? [1911] : [1936, 1946],
      'docs/corredores.md',
      ancho,
      nombre,
    )
  for (const [nombre, ejes] of Object.entries(EJES_CAMINOS_1889))
    ejes.forEach((e, i) => agregar(nombre + ':' + i, 'camino', e, [1889], 'docs/caminos-avenidas-evidencia.md'))
  for (const [id, cortes] of Object.entries(VIAS))
    for (const [a, ejes] of Object.entries(cortes))
      ejes.forEach((e, i) =>
        agregar(
          ['via', id, a, i].join(':'),
          'ferrocarril',
          e,
          +a === 1936 ? [1936, 1946] : [+a],
          'docs/ferrocarriles-georreferencia.json',
        ),
      )
  for (const [a, vias] of [
    [1889, VIAS_1889],
    [1911, VIAS_1911],
  ])
    for (const [id, ejes] of Object.entries(vias))
      ejes.forEach((e, i) =>
        agregar(['linea', id, a, i].join(':'), 'ferrocarril', e, [a], 'docs/ferrocarriles-georreferencia.json'),
      )
  for (const [a, ejes] of Object.entries({ ...EJES_1889, ...EJES }))
    ejes.forEach((e, i) => agregar('tranvia:' + a + ':' + i, 'tranvia', e, [+a], 'docs/rieles-evidencia.md'))
  for (const [id, e] of Object.entries({ ...ejesDCN, pastora: EJE_LA_PASTORA }))
    agregar(
      'electrico:' + id,
      'tranvia',
      e,
      CIERRAN_ANTES_DE_1946.includes(id) ? [1936] : [1936, 1946],
      'Cilento 2021 y Sosa hacia 1936-1937, sobre las calles del DCN. docs/tranvias-dcn.md',
    )
  return { version: VERSION_RED, sistema: SISTEMA_RED, fuentes, tramos }
}

// Radio del círculo por tres muestras en píxeles. Rectas y puntos repetidos no definen radio.
export function radioLocal(a, b, c) {
  const dobleArea = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
  const largo = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
  return dobleArea ? Math.round((largo(a, b) * largo(b, c) * largo(a, c)) / (4 * dobleArea)) : null
}

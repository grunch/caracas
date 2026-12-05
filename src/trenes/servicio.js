/**
 * Qué tren corre en cada época (#554, T82.TREN.2). Por línea, el año en que nace y en que muere su servicio, cada uno
 * con su fuente, y las contradicciones sin resolver, copiados de `docs/evidencias/rieles.json` (las claves de
 * `fuentes` son las de esa ficha, con su enlace; el relato está en `docs/rieles-evidencia.md`). Lo que no es
 * `documentado` lleva `incierto: true`. tests/unit/trenes-servicio.test.js coteja cada fecha con la ficha.
 *
 * La regla: una línea corre en una época si nace antes o en su año, muere después y la época no está en `sinResolver`
 * (un año en que las fuentes no dejan decir si había servicio: mientras no se resuelva, no lleva tren).
 *
 * No entra en el JS de entrada (tests/unit/trenes-rutas.test.js).
 */
import { RUTAS } from './rutas.js'

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** El año de cada época de la línea de tiempo (el mismo que `AÑOS_DE_EPOCA` de src/fichas.js, sin cargarlo). */
export const AÑOS = Object.freeze([1578, 1772, 1843, 1889, 1911, 1936, 1946])

const fecha = (año, certeza, fuentes, dice, disputa = null) => ({
  año, certeza, incierto: certeza !== 'documentada', fuentes, dice, ...(disputa ? { disputa } : {}),
})

/** Las tres líneas con tren (#554), en el orden de su tabla. */
export const LINEAS_SERVICIO = congelar([
  {
    linea: 'la-guaira',
    nombre: 'Ferrocarril La Guaira–Caracas',
    evidencia: 'riel:fc-la-guaira',
    nace: fecha(1883, 'documentada', ['css', 'dhv', 'cil'], 'Abre en 1883, con vía de 914 mm: en el año coinciden las cuatro fuentes'),
    muere: fecha(1951, 'dudosa', ['lcs'], 'El gobierno lo compra en 1950; tras las tormentas de 1951 no vuelve a operar', 'Cuándo deja de funcionar'),
    sinResolver: [],
    contradicciones: [
      {
        asunto: 'Fecha de la apertura de 1883',
        afirmaciones: [
          { dice: 'Llega a la capital en junio de 1883', fuente: 'css' },
          { dice: 'Lleva pasajeros desde julio de 1883', fuente: 'lcs' },
          { dice: 'Guzmán Blanco lo inaugura el 25 de julio de 1883', fuente: 'dhv' },
          { dice: 'Entra en servicio de carga y pasajeros el 27 de septiembre de 1883', fuente: 'cil' },
        ],
      },
      {
        asunto: 'Cuándo deja de funcionar',
        afirmaciones: [
          { dice: 'Tormentas de 1951 dañan la línea y no vuelve a operar', fuente: 'lcs' },
          { dice: '«La misma suerte correría el Ferrocarril Caracas-La Guaira en 1952»', fuente: 'f46' },
        ],
      },
    ],
  },
  {
    linea: 'central',
    nombre: 'Ferrocarril Central de Venezuela',
    evidencia: 'riel:fc-central',
    nace: fecha(1886, 'documentada', ['css'], 'Abre en septiembre de 1886 de la estación Santa Rosa a Petare: 10 km, a vapor'),
    muere: fecha(1953, 'dudosa', ['css'], 'Levanta sus rieles en 1953', 'Cuándo deja de funcionar'),
    sinResolver: [
      {
        año: 1946,
        fuentes: ['f46', 'css', 'plano1946'],
        motivo: 'En 1946 no se sabe si había servicio: la FAC dice que dejó de funcionar hacia 1947, con los tranvías, '
          + 'y Morrison que levantó sus rieles en 1953; el plano de 1946 rotula «Calle La Línea» y todavía dibuja la vía. '
          + 'Mientras no se resuelva, no lleva tren.',
      },
    ],
    contradicciones: [
      {
        asunto: 'Cuándo deja de funcionar',
        afirmaciones: [
          { dice: 'Levanta sus rieles en 1953', fuente: 'css' },
          { dice: 'Dejó de funcionar hacia 1947, con los tranvías', fuente: 'f46' },
        ],
      },
    ],
  },
  {
    linea: 'gran-ferrocarril',
    nombre: 'Gran Ferrocarril de Venezuela',
    evidencia: 'riel:gran-ferrocarril',
    nace: fecha(1890, 'documentada', ['css'], 'El primer tramo abre en 1890'),
    muere: fecha(1966, 'documentada', ['css'], 'Deja de correr trenes a Valencia en 1966'),
    sinResolver: [
      {
        año: 1889,
        fuentes: ['plano1889', 'css', 'cil'],
        motivo: 'En 1889 la línea va «en obra»: el plano de Mestre dibuja la vía y su texto cuenta la línea a Antímano '
          + 'entre las que «parten» de la ciudad, pero Morrison abre el primer tramo en 1890 y Cilento llega a Las Adjuntas '
          + 'en febrero de 1890. Mientras no se resuelva, no lleva tren.',
      },
    ],
    contradicciones: [
      {
        asunto: 'Cuándo queda completa la línea a Valencia',
        afirmaciones: [
          { dice: 'Llega a Valencia el 30 de diciembre de 1893', fuente: 'cil' },
          { dice: 'Se completa en febrero de 1894', fuente: 'wen' },
          { dice: 'Inauguración el 1 de febrero de 1894', fuente: 'wes' },
        ],
      },
      {
        asunto: 'Si en 1889 la vía ya estaba en servicio',
        afirmaciones: [
          { dice: 'El texto del plano de 1889 cuenta la línea a Antímano entre las cuatro que «parten» de la ciudad, y el plano dibuja su vía', fuente: 'plano1889' },
          { dice: 'El primer tramo abre en 1890', fuente: 'css' },
          { dice: 'Llega a Las Adjuntas en febrero de 1890', fuente: 'cil' },
        ],
      },
    ],
  },
])

const NO_HAY = Object.freeze({ corre: false, incierto: false, motivo: 'Ni la línea ni la época están en la tabla de #554.', fuentes: Object.freeze([]) })

/** Una fila de la tabla: si la línea corre en la época, por qué y con qué fuentes. */
function fila(l, epoca) {
  const año = AÑOS[epoca]
  const base = { linea: l.linea, epoca, año }
  const duda = l.sinResolver.find((s) => s.año === año)
  if (duda) return { ...base, corre: false, incierto: true, motivo: duda.motivo, fuentes: duda.fuentes }
  if (año < l.nace.año) {
    return { ...base, corre: false, incierto: l.nace.incierto, motivo: `En ${año} todavía no corre: ${l.nace.dice.toLowerCase()}.`, fuentes: l.nace.fuentes }
  }
  if (año >= l.muere.año) {
    return { ...base, corre: false, incierto: l.muere.incierto, motivo: `En ${año} ya no corre: ${l.muere.dice.toLowerCase()}.`, fuentes: l.muere.fuentes }
  }
  return {
    ...base,
    corre: true,
    incierto: l.nace.incierto,
    motivo: `Corre de ${l.nace.año} (${l.nace.dice.toLowerCase()}) a ${l.muere.año} (${l.muere.dice.toLowerCase()}).`,
    fuentes: [...new Set([...l.nace.fuentes, ...l.muere.fuentes])],
  }
}

const TABLA = congelar(AÑOS.flatMap((_, epoca) => LINEAS_SERVICIO.map((l) => fila(l, epoca))))

/** La tabla entera: una fila por época y línea, en el orden de las épocas y de LINEAS_SERVICIO. */
export const tablaDeServicio = () => TABLA

/** ¿La línea corre en la época? Devuelve su fila ({ corre, incierto, motivo, fuentes, … }). */
export const servicio = (linea, epoca) => TABLA.find((f) => f.linea === linea && f.epoca === epoca) ?? NO_HAY

/** Las rutas que llevan tren en la época, de `rutas` (por omisión, las de src/trenes/rutas.js). */
export const rutasConTren = (epoca, rutas = RUTAS) => rutas.filter((r) => r.epoca === epoca && servicio(r.linea, epoca).corre)
